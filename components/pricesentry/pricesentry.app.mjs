import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "pricesentry",
  propDefinitions: {
    itemId: {
      type: "string",
      label: "Tracked Item",
      description: "The tracked product to inspect, e.g. `4`. Leave blank to include every tracked product. Use **List Tracked Items** to discover item IDs.",
      optional: true,
      async options() {
        const { items = [] } = await this.listTrackedItems();
        return items.map((item) => ({
          label: `#${item.id} ${item.label || item.sku} (${item.sku})`,
          value: String(item.id),
        }));
      },
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum rows to return, e.g. `100`. Between 1 and 500.",
      optional: true,
      min: 1,
      max: 500,
      default: 100,
    },
  },
  methods: {
    _baseUrl() {
      return "https://pricesentry.listingrail.com";
    },
    _headers() {
      return {
        Authorization: `Bearer ${this.$auth.api_key}`,
        Accept: "application/json",
      };
    },
    _makeRequest({
      $ = this, path, ...opts
    } = {}) {
      return axios($, {
        baseURL: this._baseUrl(),
        headers: this._headers(),
        ...opts,
        url: path,
      });
    },
    listTrackedItems(args = {}) {
      return this._makeRequest({
        path: "/api/items",
        ...args,
      });
    },
    addTrackedItem(args = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/api/items",
        ...args,
      });
    },
    deleteTrackedItem({
      itemId, ...args
    } = {}) {
      const id = String(itemId ?? "").trim();
      if (!/^[1-9]\d*$/.test(id)) {
        throw new Error(`Invalid tracked item ID: ${itemId}. Use List Tracked Items to find the numeric item ID.`);
      }
      return this._makeRequest({
        method: "DELETE",
        path: `/api/items/${encodeURIComponent(id)}`,
        ...args,
      });
    },
    getHealthSummary(args = {}) {
      return this._makeRequest({
        path: "/api/health-summary",
        ...args,
      });
    },
    listMapExceptions({
      limit, afterId, ...args
    } = {}) {
      const params = {};
      if (limit !== undefined && limit !== null) {
        params.limit = limit;
      }
      if (afterId !== undefined && afterId !== null && String(afterId).trim() !== "") {
        params.after_id = afterId;
      }
      return this._makeRequest({
        path: "/api/map-exceptions",
        params,
        ...args,
      });
    },
    listObservations({
      itemId, limit, afterId, ...args
    } = {}) {
      const params = {};
      if (itemId !== undefined && itemId !== null && String(itemId).trim() !== "") {
        params.item_id = itemId;
      }
      if (limit !== undefined && limit !== null) {
        params.limit = limit;
      }
      if (afterId !== undefined && afterId !== null && String(afterId).trim() !== "") {
        params.after_id = afterId;
      }
      return this._makeRequest({
        path: "/api/observations",
        params,
        ...args,
      });
    },
    triggerMonitoringRun(args = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/api/runs/trigger",
        ...args,
      });
    },
  },
};
