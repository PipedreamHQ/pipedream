import { axios } from "@pipedream/platform";

const BASE_URLS = {
  production: "https://api.didww.com/v3",
  sandbox: "https://sandbox-api.didww.com/v3",
};

const DEFAULT_PAGE_SIZE = 50;

export default {
  type: "app",
  app: "didww",
  propDefinitions: {
    countryId: {
      type: "string",
      label: "Country",
      description: "The country to search for available phone numbers.",
      async options({ page }) {
        const { data } = await this.listCountries({
          params: {
            "filter[is_available]": true,
            "sort": "name",
            "page[number]": page + 1,
            "page[size]": DEFAULT_PAGE_SIZE,
          },
        });
        return data.map(({
          id: value, attributes: {
            name, iso, prefix,
          },
        }) => ({
          value,
          label: `${name} (${iso}, +${prefix})`,
        }));
      },
    },
    didGroupId: {
      type: "string",
      label: "DID Group",
      description: "The DID group (country, area and number type) to buy a number from.",
      async options({
        page, countryId,
      }) {
        const { data } = await this.listDidGroups({
          params: {
            "filter[country.id]": countryId,
            "filter[is_available]": true,
            "page[number]": page + 1,
            "page[size]": DEFAULT_PAGE_SIZE,
          },
        });
        return data.map(({
          id: value, attributes: {
            area_name: areaName, prefix, features = [],
          },
        }) => ({
          value,
          label: `${areaName} (+${prefix}) [${features.join(", ")}]`,
        }));
      },
    },
    skuId: {
      type: "string",
      label: "SKU",
      description: "The purchasable variant of the DID group. An SKU with 0 included channels cannot carry calls until capacity is added.",
      async options({ didGroupId }) {
        const response = await this.getDidGroup({
          didGroupId,
          params: {
            include: "stock_keeping_units",
          },
        });
        return this.getIncluded(response, "stock_keeping_units").map(({
          id: value, attributes: {
            setup_price: setupPrice, monthly_price: monthlyPrice,
            channels_included_count: channels,
          },
        }) => ({
          value,
          label: `${channels} channel(s) — setup ${setupPrice}, monthly ${monthlyPrice}`,
        }));
      },
    },
    didId: {
      type: "string",
      label: "DID",
      description: "A phone number (DID) on your DIDWW account.",
      async options({ page }) {
        const { data } = await this.listDids({
          params: {
            "sort": "number",
            "page[number]": page + 1,
            "page[size]": DEFAULT_PAGE_SIZE,
          },
        });
        return data.map(({
          id: value, attributes: {
            number, description,
          },
        }) => ({
          value,
          label: description
            ? `+${number} (${description})`
            : `+${number}`,
        }));
      },
    },
    voiceInTrunkId: {
      type: "string",
      label: "Voice IN Trunk",
      description: "The trunk that receives the inbound calls for a DID.",
      async options({ page }) {
        const { data } = await this.listVoiceInTrunks({
          params: {
            "page[number]": page + 1,
            "page[size]": DEFAULT_PAGE_SIZE,
          },
        });
        return data.map(({
          id: value, attributes: { name: label },
        }) => ({
          value,
          label,
        }));
      },
    },
  },
  methods: {
    _baseUrl() {
      return BASE_URLS[this.$auth.environment] ?? BASE_URLS.production;
    },
    _headers() {
      return {
        "Api-Key": this.$auth.api_key,
        // API 2026-11-19 (the default for new accounts) refuses Api-Key auth
        // and requires short-lived bearer tokens. 2026-04-16 has no sunset date.
        "X-DIDWW-API-Version": "2026-04-16",
        "Accept": "application/vnd.api+json",
        "Content-Type": "application/vnd.api+json",
      };
    },
    async _makeRequest({
      $ = this, path, ...opts
    }) {
      try {
        return await axios($, {
          url: `${this._baseUrl()}${path}`,
          headers: this._headers(),
          ...opts,
        });
      } catch (error) {
        const errors = error.response?.data?.errors;
        if (Array.isArray(errors) && errors.length) {
          const details = errors.map((e) => e.detail || e.title).join("; ");
          throw new Error(`DIDWW API error (${error.response.status}): ${details}`);
        }
        throw error;
      }
    },
    /**
     * Returns the resources of a given type from a JSON:API `included` array.
     */
    getIncluded(response, type) {
      return (response?.included ?? []).filter((item) => item.type === type);
    },
    /**
     * Flattens a JSON:API resource into `{ id, type, ...attributes }`.
     */
    flatten(resource) {
      if (!resource) {
        return resource;
      }
      return {
        id: resource.id,
        type: resource.type,
        ...resource.attributes,
      };
    },
    listCountries(opts = {}) {
      return this._makeRequest({
        path: "/countries",
        ...opts,
      });
    },
    listDidGroups(opts = {}) {
      return this._makeRequest({
        path: "/did_groups",
        ...opts,
      });
    },
    getDidGroup({
      didGroupId, ...opts
    }) {
      return this._makeRequest({
        path: `/did_groups/${didGroupId}`,
        ...opts,
      });
    },
    listDids(opts = {}) {
      return this._makeRequest({
        path: "/dids",
        ...opts,
      });
    },
    getDid({
      didId, ...opts
    }) {
      return this._makeRequest({
        path: `/dids/${didId}`,
        ...opts,
      });
    },
    updateDid({
      didId, ...opts
    }) {
      return this._makeRequest({
        method: "PATCH",
        path: `/dids/${didId}`,
        ...opts,
      });
    },
    createOrder(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/orders",
        ...opts,
      });
    },
    getBalance(opts = {}) {
      return this._makeRequest({
        path: "/balance",
        ...opts,
      });
    },
    listVoiceInTrunks(opts = {}) {
      return this._makeRequest({
        path: "/voice_in_trunks",
        ...opts,
      });
    },
    createVoiceInTrunk(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/voice_in_trunks",
        ...opts,
      });
    },
    /**
     * Iterates over every resource of a paginated collection endpoint.
     */
    async *paginate({
      fn, params = {}, max,
    }) {
      let pageNumber = 1;
      let count = 0;
      while (true) {
        const { data = [] } = await fn({
          params: {
            ...params,
            "page[number]": pageNumber,
            "page[size]": DEFAULT_PAGE_SIZE,
          },
        });
        for (const item of data) {
          yield item;
          if (max && ++count >= max) {
            return;
          }
        }
        if (data.length < DEFAULT_PAGE_SIZE) {
          return;
        }
        pageNumber++;
      }
    },
  },
};
