import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "cleanedweb",
  propDefinitions: {
    apiId: {
      type: "string",
      label: "Catalog API",
      description: "The catalog API to use, such as `Steam Most Played Games`. Search the list by name, or enter the `api_id` that **Search Catalog APIs** returns. [See the catalog](https://cleanedweb.com/catalog/)",
      useQuery: true,
      async options({
        query, prevContext,
      }) {
        const offset = prevContext?.offset ?? 0;
        const { items = [] } = await this.listApis({
          params: {
            limit: 100,
            offset,
            ...(query
              ? {
                q: query,
              }
              : {}),
          },
        });
        return {
          options: items.map((api) => ({
            label: `${api.name} (${api.site?.domain ?? "unknown site"})`,
            value: api.api_id,
          })),
          context: {
            offset: items.length === 100
              ? offset + 100
              : undefined,
          },
        };
      },
    },
    endpointId: {
      type: "string",
      label: "Endpoint",
      description: "The endpoint of the selected catalog API to run; it must belong to **Catalog API**. Most APIs have one. Pick it from the list, or enter an `endpoints[].endpoint_id` that **Search Catalog APIs** returns for the same API.",
      async options({ apiId }) {
        if (!apiId) {
          return [];
        }
        const api = await this.getApi({
          apiId,
        });
        return (api.endpoints ?? [])
          .filter((endpoint) => endpoint.status === "available")
          .map((endpoint) => ({
            label: endpoint.name ?? endpoint.endpoint_id,
            value: endpoint.endpoint_id,
          }));
      },
    },
    runId: {
      type: "string",
      label: "Run ID",
      description: "The 32-character run ID, as returned by **Run Catalog API** when a run is still going",
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.cleanedweb.com";
    },
    _headers(headers = {}) {
      return {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "User-Agent": "pipedream-cleanedweb",
        ...headers,
      };
    },
    _makeRequest({
      $ = this, path, headers, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(headers),
        ...opts,
      });
    },
    _catalogPath(apiId, endpointId) {
      const api = `/v1/catalog/public/apis/${encodeURIComponent(apiId)}`;
      return endpointId
        ? `${api}/endpoints/${encodeURIComponent(endpointId)}`
        : api;
    },
    listApis(opts = {}) {
      return this._makeRequest({
        path: "/v1/catalog/public/apis",
        ...opts,
      });
    },
    getApi({
      apiId, ...opts
    }) {
      return this._makeRequest({
        path: this._catalogPath(apiId),
        ...opts,
      });
    },
    getContract({
      apiId, endpointId, ...opts
    }) {
      return this._makeRequest({
        path: `${this._catalogPath(apiId, endpointId)}/contract`,
        ...opts,
      });
    },
    startCatalogRun({
      apiId, endpointId, idempotencyKey, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `${this._catalogPath(apiId, endpointId)}/run`,
        headers: {
          "Idempotency-Key": idempotencyKey,
        },
        ...opts,
      });
    },
    getCatalogResult({
      apiId, endpointId, idempotencyKey, ...opts
    }) {
      return this._makeRequest({
        path: `${this._catalogPath(apiId, endpointId)}/result`,
        headers: {
          "Idempotency-Key": idempotencyKey,
        },
        ...opts,
      });
    },
    getRun({
      runId, ...opts
    }) {
      return this._makeRequest({
        path: `/v1/runs/${encodeURIComponent(runId)}`,
        ...opts,
      });
    },
    listRunItems({
      runId, ...opts
    }) {
      return this._makeRequest({
        path: `/v1/runs/${encodeURIComponent(runId)}/items`,
        ...opts,
      });
    },
    abortRun({
      runId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/v1/runs/${encodeURIComponent(runId)}/abort`,
        ...opts,
      });
    },
  },
};
