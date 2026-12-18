import common from "@pipedream/apify";
// Pinned: Pipedream loads the latest apify-client regardless of package.json, and
// apify-client 3.x removed `requestInterceptors` (used below for the tracking header).
import { ApifyClient } from "apify-client@2.26.1";

export default {
  type: "app",
  app: "apify_oauth",
  propDefinitions: {
    ...common.propDefinitions,
  },
  methods: {
    ...common.methods,
    getAuthToken() {
      return this.$auth.oauth_access_token;
    },
    _client() {
      return new ApifyClient({
        token: this.getAuthToken(),
        requestInterceptors: [
          (config) => ({
            ...config,
            headers: {
              ...(config.headers || {}),
              "x-apify-integration-platform": "pipedream",
            },
          }),
        ],
      });
    },
  },
};
