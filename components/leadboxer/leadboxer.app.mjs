import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "leadboxer",
  propDefinitions: {
    companyDomain: {
      type: "string",
      label: "Company Domain",
      description: "Domain of the company, e.g. `example.com`",
    },
    firstName: {
      type: "string",
      label: "First Name",
      description: "First name of the person, e.g. `Jane`",
    },
    lastName: {
      type: "string",
      label: "Last Name",
      description: "Last name of the person, e.g. `Doe`",
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of results to return, e.g. `10`",
      min: 1,
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.leadboxer.com/v1";
    },
    _makeRequest({
      $ = this, path, params = {}, opts = {},
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: {
          "x-api-key": this.$auth.api_key,
        },
        params: {
          ...params,
          site: this.$auth.dataset_id,
        },
        ...opts,
      });
    },
    _lookupRequest({
      $ = this, path, params = {}, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: {
          "x-api-key": this.$auth.api_key,
        },
        params: {
          ...params,
          datasetId: this.$auth.dataset_id || undefined,
        },
        ...opts,
      });
    },
    lookupIp(opts = {}) {
      return this._lookupRequest({
        path: "/ip-lookup",
        ...opts,
      });
    },
    lookupDomain(opts = {}) {
      return this._lookupRequest({
        path: "/domain-lookup",
        ...opts,
      });
    },
    lookupEmail(opts = {}) {
      return this._lookupRequest({
        method: "POST",
        path: "/email-lookup",
        ...opts,
      });
    },
    lookupPersona(opts = {}) {
      return this._lookupRequest({
        method: "POST",
        path: "/persona-lookup",
        ...opts,
      });
    },
    lookupPersonaEmail(opts = {}) {
      return this._lookupRequest({
        method: "POST",
        path: "/persona-email-lookup",
        ...opts,
      });
    },
    getCreditBalance(opts = {}) {
      return this._lookupRequest({
        path: "/management/credits",
        ...opts,
      });
    },
    listLeads(opts = {}) {
      return this._makeRequest({
        path: "/leads",
        ...opts,
      });
    },
  },
};
