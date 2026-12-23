import fs from "fs";
import path from "path";
import { axios } from "@pipedream/platform";

const MIME_EXTENSIONS = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
  "application/pdf": "pdf",
};

export default {
  type: "app",
  app: "spork",
  propDefinitions: {
    url: {
      type: "string",
      label: "URL",
      description: "Public webpage URL to process (e.g., `https://example.com`)",
    },
    imageUrl: {
      type: "string",
      label: "Image URL",
      description: "Public image URL to process (e.g., `https://example.com/photo.png`)",
    },
    store: {
      type: "boolean",
      label: "Store Output",
      description: "Set to `false` for zero-storage mode where outputs are streamed directly to `/tmp` instead of persisted in R2",
      optional: true,
    },
    syncDir: {
      type: "dir",
      accessMode: "write",
      sync: true,
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.spork.run";
    },
    _headers() {
      return {
        Authorization: `Bearer ${this.$auth.api_key}`,
      };
    },
    _makeRequest({
      $ = this, path: reqPath, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${reqPath}`,
        headers: this._headers(),
        ...opts,
      });
    },
    async _makeMediaRequest({
      $ = this, path: reqPath, data = {}, defaultExt = "bin", ...opts
    }) {
      if (data.store === false) {
        let res;
        try {
          res = await this._makeRequest({
            $,
            method: "POST",
            path: reqPath,
            data: {
              ...data,
              response: "binary",
            },
            responseType: "arraybuffer",
            returnFullResponse: true,
            ...opts,
          });
        } catch (err) {
          const raw = err?.response?.data;
          if (Buffer.isBuffer(raw)) {
            err.message = raw.toString("utf8");
          } else if (raw instanceof ArrayBuffer || ArrayBuffer.isView(raw)) {
            err.message = Buffer.from(raw).toString("utf8");
          }
          throw err;
        }
        const contentType = (res.headers?.["content-type"] || "application/octet-stream").split(";")[0].trim();
        const ext = MIME_EXTENSIONS[contentType] || defaultExt;
        const jobId = res.headers?.["x-job-id"] || `spork-${Date.now()}`;
        const safeId = String(jobId).replace(/[^a-zA-Z0-9_-]/g, "");
        const filePath = path.join("/tmp", `${safeId}.${ext}`);
        const buffer = Buffer.from(res.data);
        fs.writeFileSync(filePath, buffer);
        return {
          job_id: res.headers?.["x-job-id"] || null,
          filePath,
          contentType,
          bytes: buffer.length,
          stored: false,
        };
      }
      return this._makeRequest({
        $,
        method: "POST",
        path: reqPath,
        data,
        ...opts,
      });
    },
    getBalance(opts = {}) {
      return this._makeRequest({
        path: "/v1/balance",
        ...opts,
      });
    },
    estimateCost(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/estimate",
        ...opts,
      });
    },
    takeScreenshot(opts = {}) {
      return this._makeMediaRequest({
        path: "/v1/screenshot",
        defaultExt: "png",
        ...opts,
      });
    },
    extractMarkdown(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/markdown",
        ...opts,
      });
    },
    extractJson(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/extract",
        ...opts,
      });
    },
    renderPdf(opts = {}) {
      return this._makeMediaRequest({
        path: "/v1/pdf",
        defaultExt: "pdf",
        ...opts,
      });
    },
    removeBackground(opts = {}) {
      return this._makeMediaRequest({
        path: "/v1/bg-remove",
        defaultExt: "png",
        ...opts,
      });
    },
    transformImage(opts = {}) {
      return this._makeMediaRequest({
        path: "/v1/image",
        defaultExt: "webp",
        ...opts,
      });
    },
    transcribeAudio(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/transcribe",
        ...opts,
      });
    },
    generateImage(opts = {}) {
      return this._makeMediaRequest({
        path: "/v1/image-generate",
        defaultExt: "png",
        ...opts,
      });
    },
  },
};
