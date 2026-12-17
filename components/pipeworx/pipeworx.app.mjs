import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "pipeworx",
  propDefinitions: {
    question: {
      type: "string",
      label: "Question",
      description: "A plain-language question about public data, for example `What is the latest US CPI inflation reading?`",
    },
    task: {
      type: "string",
      label: "Task",
      description: "What you want to do, in plain words, for example `look up SEC filings for a company`.",
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of tools to return (1-20).",
      min: 1,
      max: 20,
      default: 5,
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return "https://gateway.pipeworx.io";
    },
    _headers() {
      // The API key is optional: anonymous requests work within the free
      // tier. When a key is connected it is sent as X-API-Key.
      const headers = {
        "Content-Type": "application/json",
        "User-Agent": "pipedream-pipeworx/0.0.1",
      };
      const key = this.$auth?.api_key;
      if (key) {
        headers["X-API-Key"] = key;
      }
      return headers;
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
    askPipeworx({
      question, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: "/ask",
        data: {
          question,
        },
        timeout: 90000,
        ...opts,
      });
    },
    discoverTools({
      task, limit, ...opts
    }) {
      return this._makeRequest({
        path: "/tools",
        params: {
          q: task,
          limit,
        },
        ...opts,
      });
    },
  },
};
