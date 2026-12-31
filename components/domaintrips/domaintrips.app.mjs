import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "domaintrips",
  propDefinitions: {
    domain: {
      type: "string",
      label: "Domain",
      description: "The domain name, without the protocol or a path. E.g. `github.com`",
    },
    host: {
      type: "string",
      label: "Host",
      description: "The host name, without the protocol or a path. E.g. `github.com`",
    },
    url: {
      type: "string",
      label: "URL",
      description: "The full URL, including `https://`. E.g. `https://github.com`",
    },
    query: {
      type: "string",
      label: "IP Address or Domain",
      description: "An IP address or a domain. E.g. `8.8.8.8` or `github.com`",
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.domaintrips.com/v1";
    },
    _headers() {
      return {
        "X-API-Key": this.$auth.api_key,
        "User-Agent": "DomainTrips-Pipedream/1.0",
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
    /**
     * Runs one DomainTrips tool. Only a successful call is charged.
     *
     * @param {object} opts
     * @param {string} opts.tool - The tool slug, such as `whois-lookup`
     * @param {object} opts.data - The tool input
     * @returns {Promise<object>} The answer with `data`, `cached` and `credits`
     */
    runTool({
      tool, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/tools/${tool}`,
        ...opts,
      });
    },
  },
};
