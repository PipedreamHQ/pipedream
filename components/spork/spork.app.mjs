import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "spork",
  propDefinitions: {
    url: {
      type: "string",
      label: "URL",
      description: "Public webpage URL to process",
    },
    imageUrl: {
      type: "string",
      label: "Image URL",
      description: "Public image URL to process",
    },
    store: {
      type: "boolean",
      label: "Store Output",
      description: "Set to `false` for zero-storage mode where outputs are not persisted in R2",
      optional: true,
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
      $ = this, path, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(),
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
      return this._makeRequest({
        method: "POST",
        path: "/v1/screenshot",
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
      return this._makeRequest({
        method: "POST",
        path: "/v1/pdf",
        ...opts,
      });
    },
    removeBackground(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/bg-remove",
        ...opts,
      });
    },
    transformImage(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/image",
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
      return this._makeRequest({
        method: "POST",
        path: "/v1/image-generate",
        ...opts,
      });
    },
  },
};
