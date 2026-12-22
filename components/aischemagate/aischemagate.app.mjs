import { axios } from "@pipedream/platform";

const DEFAULT_BASE_URL = "https://api.datacontractgate.com";
const VALIDATION_STATUSES = [
  200,
  207,
  422,
];

export default {
  type: "app",
  app: "aischemagate",
  propDefinitions: {
    contractId: {
      type: "string",
      label: "Contract",
      description: "Contract name or UUID.",
      async options() {
        try {
          const contracts = await this.listContracts();
          return contracts.map((contract) => {
            if (typeof contract === "string") {
              return {
                label: contract,
                value: contract,
              };
            }
            const value = contract.id
              || contract.uuid
              || contract.name
              || contract.slug;
            const label = contract.name
              || contract.title
              || contract.slug
              || String(value);
            return {
              label,
              value: String(value),
            };
          }).filter(({ value }) => value && value !== "undefined");
        } catch {
          return [];
        }
      },
    },
    contractVersion: {
      type: "string",
      label: "Contract Version",
      description: "Optional contract version. Leave blank for the latest stable version.",
      optional: true,
    },
    dryRun: {
      type: "boolean",
      label: "Dry Run",
      description: "Check without writing an audit row, quarantine row, or usage.",
      optional: true,
      default: false,
    },
  },
  methods: {
    _baseUrl() {
      const raw = this.$auth.base_url || DEFAULT_BASE_URL;
      return String(raw).replace(/\/+$/, "");
    },
    _headers(extra = {}) {
      const headers = {
        "X-Api-Key": this.$auth.api_key,
        "Content-Type": "application/json",
        "Accept": "application/json",
      };
      for (const [
        key,
        value,
      ] of Object.entries(extra)) {
        if (value !== undefined && value !== null && value !== "") {
          headers[key] = value;
        }
      }
      return headers;
    },
    _httpError(status, data) {
      const detail = typeof data === "string"
        ? data
        : data?.message || data?.error || (data
          ? JSON.stringify(data)
          : "");
      const suffix = detail
        ? ` ${detail}`
        : "";
      if (status === 401 || status === 403) {
        return new Error(
          `Authentication failed (${status}). Check your API key.${suffix}`,
        );
      }
      if (status === 404) {
        return new Error(`Contract not found (404).${suffix}`);
      }
      if (status === 409) {
        return new Error(
          `Conflict (409). The contract version may not match.${suffix}`,
        );
      }
      if (status === 429) {
        return new Error(`Rate limited (429). Retry later.${suffix}`);
      }
      if (status >= 500) {
        return new Error(`AISchemaGate server error (${status}).${suffix}`);
      }
      return new Error(
        `AISchemaGate request failed (${status ?? "no status"}).${suffix}`,
      );
    },
    async _makeRequest({
      $ = this, path, ...opts
    }) {
      const {
        headers, ...rest
      } = opts;
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        ...rest,
        headers: this._headers(headers),
      });
    },
    async _requestValidation({
      $ = this, path, data, params, headers,
    }) {
      try {
        const response = await this._makeRequest({
          $,
          method: "POST",
          path,
          data,
          params,
          headers,
          validateStatus: (status) => VALIDATION_STATUSES.includes(status),
          returnFullResponse: true,
        });
        return {
          status: response.status,
          body: response.data,
        };
      } catch (error) {
        const status = error.response?.status;
        const errData = error.response?.data ?? error.message;
        throw this._httpError(status, errData);
      }
    },
    _unwrapContracts(response) {
      if (Array.isArray(response)) {
        return response;
      }
      if (Array.isArray(response?.contracts)) {
        return response.contracts;
      }
      if (Array.isArray(response?.items)) {
        return response.items;
      }
      if (Array.isArray(response?.data)) {
        return response.data;
      }
      return [];
    },
    async listContracts({ $ = this } = {}) {
      const response = await this._makeRequest({
        $,
        path: "/contracts",
      });
      return this._unwrapContracts(response);
    },
    validateAiOutput({
      $ = this, contractId, data, disposition, dryRun, contractVersion,
    }) {
      const headers = {};
      if (contractVersion) {
        headers["X-Contract-Version"] = contractVersion;
      }
      return this._requestValidation({
        $,
        path: `/egress/${encodeURIComponent(contractId)}`,
        params: {
          disposition: disposition || "fail",
          dry_run: dryRun ?? false,
        },
        data,
        headers,
      });
    },
    validateRecord({
      $ = this, contractId, data, dryRun, contractVersion, idempotencyKey,
    }) {
      const headers = {};
      if (contractVersion) {
        headers["X-Contract-Version"] = contractVersion;
      }
      if (idempotencyKey) {
        headers["Idempotency-Key"] = idempotencyKey;
      }
      return this._requestValidation({
        $,
        path: `/v1/ingest/${encodeURIComponent(contractId)}`,
        params: {
          dry_run: dryRun ?? false,
        },
        data,
        headers,
      });
    },
  },
};
