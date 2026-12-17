import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "staticbox",
  propDefinitions: {},
  methods: {
    _makeRequest($, options) {
      return axios($, {
        ...options,
        baseURL: "https://staticbox.co",
        headers: {
          Authorization: `Bearer ${this.$auth.api_key}`,
        },
      });
    },
    checkPage({ $, url }) {
      return this._makeRequest($, {
        method: "POST",
        url: "/api/browser/check_page",
        data: {
          url,
        },
      });
    },
  },
};
