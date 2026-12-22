import { axios } from "@pipedream/platform";

const MAX_DOMAINS = 100;

export default {
  type: "app",
  app: "checkdomainrating",
  propDefinitions: {
    domains: {
      type: "string[]",
      label: "Domains",
      description: "Up to 100 domains or URLs, e.g. `[\"example.com\", \"https://www.example.org/page\"]`. URLs are reduced to their domain.",
    },
  },
  methods: {
    _baseUrl() {
      return "https://checkdomainrating.com/api/v1";
    },
    _headers() {
      return {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "Accept": "application/json",
      };
    },
    _makeRequest({
      $ = this, path, headers, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: {
          ...this._headers(),
          ...headers,
        },
        ...opts,
      });
    },
    cleanDomains(domains) {
      let list = domains;
      if (typeof list === "string") {
        try {
          list = JSON.parse(list);
        } catch {
          list = list.split(/[\s,]+/);
        }
      }
      if (!Array.isArray(list)) list = [
        list,
      ];
      return list
        .map((entry) => String(entry ?? "").trim())
        .filter((entry) => entry.length > 0);
    },
    async rateDomains({
      domains, ...opts
    }) {
      const list = this.cleanDomains(domains);
      if (list.length === 0) {
        throw new Error("Add at least one domain.");
      }
      if (list.length > MAX_DOMAINS) {
        throw new Error(`One request takes at most ${MAX_DOMAINS} domains. ${list.length} were given.`);
      }
      return this._makeRequest({
        method: "POST",
        path: "/ratings",
        data: {
          domains: list,
        },
        ...opts,
      });
    },
    listDownloads(opts = {}) {
      return this._makeRequest({
        path: "/downloads",
        ...opts,
      });
    },
  },
};
