import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "seltz",
  propDefinitions: {
    query: {
      type: "string",
      label: "Query",
      description: "What to search for, in keywords or plain language. Example: `latest EU AI Act guidance`",
    },
    scope: {
      type: "string",
      label: "Scope",
      description: "The data set to search. Leave empty for the default, `web`. Example: `news`. [See the documentation](https://docs.seltz.ai/data/data-concepts)",
      options: [
        "web",
        "news",
        "wikipedia",
        "people",
        "companies",
        "financial-reports",
      ],
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.seltz.ai/v1";
    },
    _makeRequest({
      $ = this, path, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: {
          "x-api-key": `${this.$auth.api_key}`,
          "Content-Type": "application/json",
        },
        ...opts,
      });
    },
    /**
     * Searches the web.
     * @param {object} opts - Request options, with the request body in `data`
     * @returns {Promise<object>} The search response, with `documents`
     */
    searchDocuments(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/search",
        ...opts,
      });
    },
    /**
     * Fetches up to 20 URLs as Markdown.
     * @param {object} opts - Request options, with the request body in `data`
     * @returns {Promise<object>} The fetch response, with one entry in `results` per URL
     */
    fetchUrls(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/fetch",
        ...opts,
      });
    },
    /**
     * Answers a question with citations.
     * @param {object} opts - Request options, with the request body in `data`
     * @returns {Promise<object>} The answer response, with `answer` and `citations`
     */
    answerQuestion(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/answer",
        ...opts,
      });
    },
  },
};
