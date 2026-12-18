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
      const contentType = metadata?.contentType || "application/octet-stream";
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
        let asset;
        try {
          const status = await this._makeRequest({
            $,
            path: `/assets/files/${encodeURIComponent(upload.id)}/status`,
          });
          asset = status?.data;
        } catch (err) {
          // A still-processing upload can briefly answer 500; keep polling.
          if (err?.response?.status !== 500) {
            throw err;
          }
        }
        if (asset?.status === "finished") {
          return `https://asset.imagine.art/processed/${upload.id}`;
        }
        if (asset?.status === "error") {
          throw new Error("ImagineArt could not process the uploaded file");
        }
        if (Date.now() > deadline) {
          throw new Error("ImagineArt asset upload timed out while processing");
        }
        await new Promise((resolve) => setTimeout(resolve, 2000));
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
