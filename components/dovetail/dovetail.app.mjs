import { axios } from "@pipedream/platform";
import { BASE_URL } from "./common/constants.mjs";

export default {
  type: "app",
  app: "dovetail",
  propDefinitions: {
    projectId: {
      type: "string",
      label: "Project ID",
      description: "The ID of the Dovetail project, e.g. `1A2B3C4D5E6F7G8H9I0J1K`. Use **List Projects** to find it.",
    },
    pageLimit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of items to return, from 1 to 100, e.g. `25`.",
      min: 1,
      max: 100,
      optional: true,
    },
    startCursor: {
      type: "string",
      label: "Start Cursor",
      description: "Cursor for the next page, e.g. the `page.next_cursor` value from a previous call. Leave empty for the first page.",
      optional: true,
    },
  },
  methods: {
    _makeRequest({
      $ = this, path, ...opts
    }) {
      return axios($, {
        url: `${BASE_URL}${path}`,
        headers: {
          Authorization: `Bearer ${this.$auth.api_token}`,
        },
        ...opts,
      });
    },
    searchWorkspace(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v2/search",
        ...opts,
      });
    },
    listProjects(opts = {}) {
      return this._makeRequest({
        path: "/v1/projects",
        ...opts,
      });
    },
    getProject({
      projectId, ...opts
    }) {
      return this._makeRequest({
        path: `/v1/projects/${encodeURIComponent(projectId)}`,
        ...opts,
      });
    },
  },
};
