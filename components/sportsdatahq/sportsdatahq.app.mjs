import { axios } from "@pipedream/platform";
import constants from "./common/constants.mjs";

export default {
  type: "app",
  app: "sportsdatahq",
  propDefinitions: {
    sport: {
      type: "string",
      label: "Sport",
      description: "The sport to query",
      options: constants.SPORTS,
    },
  },
  methods: {
    _baseUrl() {
      return "https://mcp.sportsdatahq.com/v1";
    },
    _headers() {
      return {
        "x-api-key": this.$auth.api_key,
        "content-type": "application/json",
      };
    },
    // Every tool is a POST with a JSON body: /v1/<sport>/<tool>
    callTool({
      $ = this, sport, tool, data = {}, ...opts
    }) {
      return axios($, {
        method: "POST",
        url: `${this._baseUrl()}/${sport}/${tool}`,
        headers: this._headers(),
        data,
        ...opts,
      });
    },
  },
};
