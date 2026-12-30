import { axios } from "@pipedream/platform";
import { CLIENT_VERSION } from "./common/constants.mjs";

const SEARCH_URL = "https://api.search.tinyfish.ai";
const FETCH_URL = "https://api.fetch.tinyfish.ai";
const AGENT_URL = "https://agent.tinyfish.ai";

export default {
  type: "app",
  app: "tinyfish",
  propDefinitions: {
    runId: {
      type: "string",
      label: "Run ID",
      description: "The ID of a Web Agent run, e.g. `3a8d2c2f-a2df-4be3-8ab6-7e1c8ae27a08`."
        + " Returned by **Run Web Agent** (the `run_id` field). Use **List Runs** to find earlier runs.",
    },
  },
  methods: {
    _headers() {
      return {
        "X-API-Key": this.$auth.api_key,
        "X-TF-Client-Name": "pipedream",
        "X-TF-Client-Version": CLIENT_VERSION,
      };
    },
    _makeRequest({
      $ = this, headers, ...args
    }) {
      return axios($, {
        headers: {
          ...this._headers(),
          ...headers,
        },
        ...args,
      });
    },
    search({
      params, ...args
    } = {}) {
      return this._makeRequest({
        method: "GET",
        url: SEARCH_URL,
        params,
        ...args,
      });
    },
    fetchPages({
      data, ...args
    } = {}) {
      return this._makeRequest({
        method: "POST",
        url: FETCH_URL,
        data,
        ...args,
      });
    },
    runWebAgent({
      data, ...args
    } = {}) {
      return this._makeRequest({
        method: "POST",
        url: `${AGENT_URL}/v1/automation/run-async`,
        data,
        ...args,
      });
    },
    getRun({
      runId, ...args
    }) {
      return this._makeRequest({
        method: "GET",
        url: `${AGENT_URL}/v1/runs/${encodeURIComponent(runId)}`,
        ...args,
      });
    },
    listRuns({
      params, ...args
    } = {}) {
      return this._makeRequest({
        method: "GET",
        url: `${AGENT_URL}/v1/runs`,
        params,
        ...args,
      });
    },
  },
};
