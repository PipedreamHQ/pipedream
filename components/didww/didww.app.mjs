import { axios } from "@pipedream/platform";

const BASE_URLS = {
  production: "https://api.didww.com/v3",
  sandbox: "https://sandbox-api.didww.com/v3",
};

const TOKEN_URLS = {
  production: "https://auth.didww.com/token",
  sandbox: "https://auth-sandbox.didww.com/token",
};

const API_VERSION = "2026-11-19";
const TOKEN_TTL_SECONDS = 900;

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
    smsTrunkId: {
      type: "string",
      label: "SMS Trunk",
      description: "The SMS trunk that receives the inbound SMS for a DID.",
      async options({ page }) {
        const { data } = await this.listSmsTrunks({
          params: {
            "page[number]": page + 1,
            "page[size]": DEFAULT_PAGE_SIZE,
          },
        });
        return data.map(({
          id: value, attributes: {
            name, configuration,
          },
        }) => ({
          value,
          label: configuration?.type
            ? `${name} (${configuration.type})`
            : name,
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
    _environment() {
      return this.$auth.environment === "sandbox"
        ? "sandbox"
        : "production";
    },
    _baseUrl() {
      return BASE_URLS[this._environment()];
    },
    /**
     * API 2026-11-19 refuses the Api-Key header on API calls. The API key is
     * exchanged for a short-lived bearer token, which also selects the API
     * version. Tokens are cached for the rest of the execution.
     */
    async _getAccessToken($, { force = false } = {}) {
      const cached = this._accessToken;
      if (!force && cached && cached.expiresAt - Date.now() > 60 * 1000) {
        return cached.value;
      }
      let response;
      try {
        response = await axios($, {
          method: "POST",
          url: TOKEN_URLS[this._environment()],
          headers: {
            "Api-Key": this.$auth.api_key,
            "Content-Type": "application/json",
          },
          data: {
            aud: "api.didww.com",
            api_version: API_VERSION,
            expires_in: TOKEN_TTL_SECONDS,
          },
        });
      } catch (error) {
        const status = error.response?.status;
        const detail = error.response?.data?.error_description ?? error.response?.data?.error;
        throw new Error(`DIDWW authentication failed${status
          ? ` (${status})`
          : ""}: ${detail ?? error.message}. Check the API key, its IP restrictions, and that it belongs to the selected environment.`);
      }
      this._accessToken = {
        value: response.access_token,
        expiresAt: Date.now() + response.expires_in * 1000,
      };
      return response.access_token;
    },
    async _headers($, opts) {
      return {
        "Authorization": `Bearer ${await this._getAccessToken($, opts)}`,
        "Accept": "application/vnd.api+json",
        "Content-Type": "application/vnd.api+json",
      };
    },
    async _makeRequest({
      $ = this, path, ...opts
    }) {
      const request = async (force) => axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: await this._headers($, {
          force,
        }),
        ...opts,
      });
      try {
        try {
          return await request(false);
        } catch (error) {
          // An expired or revoked token: mint a new one and retry once.
          if (error.response?.status === 401) {
            return await request(true);
          }
          throw error;
        }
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
    listSmsTrunks(opts = {}) {
      return this._makeRequest({
        path: "/sms_trunks",
        ...opts,
      });
    },
    createSmsTrunk(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/sms_trunks",
        ...opts,
      });
    },
    deleteSmsTrunk({
      smsTrunkId, ...opts
    }) {
      return this._makeRequest({
        method: "DELETE",
        path: `/sms_trunks/${smsTrunkId}`,
        ...opts,
      });
    },
    /**
     * Routes a DID's inbound SMS to an SMS trunk (or clears it with `null`).
     */
    setDidSmsTrunk({
      didId, smsTrunkId, ...opts
    }) {
      return this.updateDid({
        didId,
        data: {
          data: {
            id: didId,
            type: "dids",
            relationships: {
              sms_trunk: {
                data: smsTrunkId
                  ? {
                    type: "sms_trunks",
                    id: smsTrunkId,
                  }
                  : null,
              },
            },
          },
        },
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
