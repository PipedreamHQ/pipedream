import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "staticbox",
  propDefinitions: {},
  methods: {
    checkPage({ $, url }) {
      return axios($, {
        method: "POST",
        url: "https://staticbox.co/api/browser/check_page",
        headers: {
          Authorization: `Bearer ${this.$auth.api_key}`,
        },
        data: {
          url,
        },
      });
    },
  },
};
