import { axios } from "@pipedream/platform";

/**
 * Helmate public API app for Pipedream.
 * Auth: API key (`hlm_…`) from Helmate Profile → API keys.
 * Docs: https://helmate.ai/en/api
 * Copy into a fork of PipedreamHQ/pipedream as components/helmate/
 */
export default {
  type: "app",
  app: "helmate",
  propDefinitions: {
    projectId: {
      type: "string",
      label: "Project",
      description: "Select a project or provide an ID from the **List Projects** action (`id`).",
      async options() {
        const { projects = [] } = await this.listProjects();
        return projects.map((p) => ({
          label: p.name || p.id,
          value: p.id,
        }));
      },
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Max rows to return (1–100)",
      optional: true,
      min: 1,
      max: 100,
      default: 25,
    },
  },
  methods: {
    _baseUrl() {
      return "https://app.helmate.ai";
    },
    _headers() {
      return {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "Content-Type": "application/json",
        "Accept": "application/json",
      };
    },
    async _makeRequest({
      $, path, method = "GET", params, data,
    }) {
      return axios($ ?? this, {
        url: `${this._baseUrl()}${path}`,
        method,
        headers: this._headers(),
        params,
        data,
      });
    },
    getMe(opts = {}) {
      return this._makeRequest({
        path: "/api/v1/me",
        ...opts,
      });
    },
    listProjects(opts = {}) {
      return this._makeRequest({
        path: "/api/v1/projects",
        ...opts,
      });
    },
    listExpenses({
      projectId, limit, ...opts
    }) {
      return this._makeRequest({
        path: `/api/v1/projects/${projectId}/expenses`,
        params: {
          limit,
        },
        ...opts,
      });
    },
    createExpense({
      projectId, data, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/api/v1/projects/${projectId}/expenses`,
        data,
        ...opts,
      });
    },
    listWorkDiaries({
      projectId, limit, ...opts
    }) {
      return this._makeRequest({
        path: `/api/v1/projects/${projectId}/work-diaries`,
        params: {
          limit,
        },
        ...opts,
      });
    },
    createWorkDiary({
      projectId, data, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/api/v1/projects/${projectId}/work-diaries`,
        data,
        ...opts,
      });
    },
  },
};
