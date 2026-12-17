import { axios } from "@pipedream/platform";

export const BASE_URL = "https://getdocflow.eu/api/v1";

export default {
  type: "app",
  app: "docflow",
  propDefinitions: {
    processId: {
      type: "string",
      label: "Process ID",
      description: "The signing process ID returned by **Send Document for Signature** (e.g. `proc_...`).",
    },
    position: {
      type: "integer",
      label: "Participant Position",
      description: "0-based position of the participant in the signing order.",
      min: 0,
    },
  },
  methods: {
    _apiKey() {
      // Custom API-key auth registered for the DocFlow app: a df_test_ key
      // runs in the test environment ($0, separate data); a df_live_ key
      // sends real documents. Keys: Settings → API at getdocflow.eu, or
      // self-serve bot signup (POST /api/v1/signup) for a df_test_ key.
      return this.$auth.api_key;
    },
    async _request($, config) {
      try {
        return await axios($, {
          baseURL: BASE_URL,
          maxBodyLength: Infinity,
          maxContentLength: Infinity,
          ...config,
          headers: {
            "Authorization": `Bearer ${this._apiKey()}`,
            "Content-Type": "application/json",
            ...(config.headers || {}),
          },
        });
      } catch (err) {
        const status = err && err.response && err.response.status;
        const data = (err && err.response && err.response.data) || {};
        const message = data.message || data.error || (err && err.message) || "unknown error";
        if (status === 401) {
          throw new Error("DocFlow rejected this API key (401). Check the key in Settings → API at getdocflow.eu — df_test_ keys only see test data, df_live_ keys only live data.");
        }
        if (status === 429) {
          throw new Error(`DocFlow rate/quota limit (429): ${message}`);
        }
        throw new Error(`DocFlow API error${status ? ` (${status})` : ""}: ${message}`);
      }
    },
    async createProcess($, body, idempotencyKey) {
      return this._request($, {
        method: "POST",
        url: "/processes",
        data: body,
        headers: idempotencyKey
          ? { "Idempotency-Key": idempotencyKey }
          : {},
      });
    },
    async listProcesses($) {
      return this._request($, {
        method: "GET",
        url: "/processes",
      });
    },
    async getProcess($, processId) {
      return this._request($, {
        method: "GET",
        url: `/processes/${encodeURIComponent(processId)}`,
      });
    },
    async cancelProcess($, processId) {
      return this._request($, {
        method: "POST",
        url: `/processes/${encodeURIComponent(processId)}/cancel`,
        data: {},
      });
    },
    async remindSigner($, processId, position) {
      return this._request($, {
        method: "POST",
        url: `/processes/${encodeURIComponent(processId)}/remind`,
        data: { position },
      });
    },
    async replaceSigner($, processId, data) {
      return this._request($, {
        method: "POST",
        url: `/processes/${encodeURIComponent(processId)}/replace-signer`,
        data,
      });
    },
  },
};
