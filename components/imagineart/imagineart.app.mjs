import { axios, getFileStreamAndMetadata } from "@pipedream/platform";

export default {
  type: "app",
  app: "imagineart",
  propDefinitions: {
    prompt: {
      type: "string",
      label: "Prompt",
      description: "What to create, up to 2,000 characters, e.g. `A red convertible above Cinque Terre at golden hour`.",
    },
    aspectRatio: {
      type: "string",
      label: "Aspect Ratio",
      description: "The shape of the output image, e.g. `16:9`. Leave empty to use the model default.",
      options: [
        "1:1",
        "9:16",
        "16:9",
        "4:3",
        "3:4",
        "2:3",
        "3:2",
        "21:9",
        "4:5",
        "5:4",
        "1:3",
        "3:1",
      ],
      optional: true,
    },
    generationId: {
      type: "string",
      label: "Generation ID",
      description: "The `id` returned by **Generate Image**, **Edit Image** or **Generate Frame Video** when the generation was started, e.g. `9e9f558c-4b4e-40fd-b67e-8617906c2cd1`.",
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.imagine.art/v1";
    },
    _headers() {
      return {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "Content-Type": "application/json",
      };
    },
    _makeRequest({
      $ = this, path, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(),
        ...opts,
      });
    },
    _generate({
      path, model, input, ...opts
    }) {
      const definedInput = Object.fromEntries(
        Object.entries(input).filter(([
          , value,
        ]) => value !== undefined && value !== ""),
      );
      return this._makeRequest({
        path,
        method: "POST",
        data: {
          model,
          input: definedInput,
        },
        ...opts,
      });
    },
    generateImage(args = {}) {
      return this._generate({
        path: "/image/generate",
        ...args,
      });
    },
    generateVideo(args = {}) {
      return this._generate({
        path: "/video/generate",
        ...args,
      });
    },
    // Extensionless files arrive with no contentType (the platform
    // derives it from the filename) and ImagineArt only accepts
    // image/*, video/* or audio/*, so sniff the magic bytes.
    _contentType(declared, data) {
      if (/^(image|video|audio)\//.test(declared || "")) {
        return declared;
      }
      const head = data.subarray(0, 16);
      const ascii = (start, end) => head.subarray(start, end).toString("latin1");
      const bytes = (...values) =>
        values.every((value, i) => head[i] === value);
      if (bytes(0x89, 0x50, 0x4e, 0x47)) {
        return "image/png";
      }
      if (bytes(0xff, 0xd8, 0xff)) {
        return "image/jpeg";
      }
      if (ascii(0, 4) === "GIF8") {
        return "image/gif";
      }
      if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") {
        return "image/webp";
      }
      if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WAVE") {
        return "audio/wav";
      }
      if (ascii(0, 2) === "BM") {
        return "image/bmp";
      }
      if (ascii(4, 8) === "ftyp") {
        const brand = ascii(8, 12);
        if (brand === "avif" || brand === "avis") {
          return "image/avif";
        }
        if (
          [
            "heic",
            "heix",
            "hevc",
            "hevx",
            "heim",
            "heis",
            "hevm",
            "hevs",
          ].includes(brand)
        ) {
          return "image/heic";
        }
        if (brand === "mif1" || brand === "mif2" || brand === "msf1") {
          return "image/heif";
        }
        return brand.startsWith("M4A") || brand.startsWith("M4B")
          ? "audio/mp4"
          : "video/mp4";
      }
      if (bytes(0x1a, 0x45, 0xdf, 0xa3)) {
        // WebM and Matroska share the EBML signature; the DocType
        // element (0x4282) in the header says which one this is.
        const header = data.subarray(0, 4096);
        for (let i = 0; i + 2 < header.length; i++) {
          if (header[i] !== 0x42 || header[i + 1] !== 0x82) {
            continue;
          }
          let size = header[i + 2];
          let extra = 0;
          while (extra < 8 && !(size & (0x80 >> extra))) {
            extra++;
          }
          if (extra === 8) {
            continue;
          }
          size &= 0xff >> (extra + 1);
          for (let j = 0; j < extra; j++) {
            size = (size << 8) | header[i + 3 + j];
          }
          const docType = header
            .subarray(i + 3 + extra, i + 3 + extra + size)
            .toString("latin1");
          if (docType === "webm") {
            return "video/webm";
          }
          if (docType === "matroska") {
            return "video/x-matroska";
          }
        }
        throw new Error(
          "Could not tell whether this EBML file is WebM or Matroska. " +
            "Rename it with its real extension, e.g. `/tmp/clip.webm`, " +
            "and try again.",
        );
      }
      if (
        ascii(0, 3) === "ID3" ||
        bytes(0xff, 0xfb) ||
        bytes(0xff, 0xf3) ||
        bytes(0xff, 0xf2)
      ) {
        return "audio/mpeg";
      }
      if (ascii(0, 4) === "OggS") {
        return "audio/ogg";
      }
      if (ascii(0, 4) === "fLaC") {
        return "audio/flac";
      }
      throw new Error(
        "Could not tell the file type from its contents. Rename it with " +
          "its real extension, e.g. `/tmp/reference.png`, and try again.",
      );
    },
    // ImagineArt inputs take public https URLs. A file reference (a path
    // in /tmp, a data URL, or a plain http URL) is uploaded as an asset
    // first and replaced with its public URL; https URLs pass through.
    async resolveMediaUrl({
      $, value,
    }) {
      const raw = String(value || "").trim();
      if (/^https:\/\//i.test(raw)) {
        return raw;
      }
      const {
        stream, metadata,
      } = await getFileStreamAndMetadata(raw);
      const chunks = [];
      for await (const chunk of stream) {
        chunks.push(chunk);
      }
      const data = Buffer.concat(chunks);
      const contentType = this._contentType(metadata?.contentType, data);
      const created = await this._makeRequest({
        $,
        path: "/assets/files/uploads",
        method: "POST",
        data: {
          content_type: contentType,
          content_length: data.length,
        },
      });
      const upload = created?.data;
      if (!upload?.id || !upload?.upload_url) {
        throw new Error("ImagineArt asset upload did not return an upload URL");
      }
      // The upload URL is signed storage; the API key must not be sent to it.
      await axios($, {
        url: upload.upload_url,
        method: "PUT",
        headers: {
          "Content-Type": contentType,
        },
        data,
      });
      const deadline = Date.now() + 60_000;
      for (;;) {
        const remaining = deadline - Date.now();
        if (remaining <= 0) {
          throw new Error("ImagineArt asset upload timed out while processing");
        }
        let asset;
        try {
          const status = await this._makeRequest({
            $,
            path: `/assets/files/${encodeURIComponent(upload.id)}/status`,
            // Bound each poll by the time left, so a stalled response
            // cannot outlive the deadline.
            timeout: remaining,
          });
          asset = status?.data;
        } catch (err) {
          // A still-processing upload can briefly answer 500; keep polling.
          if (err?.response?.status !== 500) {
            if (Date.now() >= deadline) {
              throw new Error("ImagineArt asset upload timed out while processing");
            }
            throw err;
          }
        }
        if (asset?.status === "finished") {
          return `https://asset.imagine.art/processed/${upload.id}`;
        }
        if (asset?.status === "error") {
          throw new Error("ImagineArt could not process the uploaded file");
        }
        await new Promise((resolve) => {
          setTimeout(resolve, Math.min(2000, Math.max(0, deadline - Date.now())));
        });
      }
    },
    getGenerationStatus({
      generationId, ...opts
    }) {
      return this._makeRequest({
        path: `/generations/${encodeURIComponent(generationId)}/status`,
        ...opts,
      });
    },
  },
};
