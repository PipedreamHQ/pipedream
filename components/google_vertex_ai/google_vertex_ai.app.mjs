import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "google_vertex_ai",
  propDefinitions: {
    projectId: {
      type: "string",
      label: "Project ID",
      description: "The ID of the Google Cloud project that has Vertex AI enabled, e.g. `my-project-123`. Use **List Projects** to find valid project IDs.",
    },
    model: {
      type: "string",
      label: "Model",
      description: "The ID of the Veo model to use for video generation, e.g. `veo-3.0-generate-001`. Model IDs change as Google releases and retires models; use **List Models** (filter by `veo`) to find the current ones.",
    },
  },
  methods: {
    _baseUrl() {
      return "https://us-central1-aiplatform.googleapis.com/v1";
    },
    _makeRequest(opts = {}) {
      const {
        $ = this,
        path,
        ...otherOpts
      } = opts;
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: {
          "Authorization": `Bearer ${this.$auth.oauth_access_token}`,
        },
        ...otherOpts,
      });
    },
    listPublisherModels(opts = {}) {
      return this._makeRequest({
        url: "https://us-central1-aiplatform.googleapis.com/v1beta1/publishers/google/models",
        ...opts,
      });
    },
    listProjects(opts = {}) {
      return this._makeRequest({
        url: "https://cloudresourcemanager.googleapis.com/v1/projects",
        ...opts,
      });
    },
    generateContent({
      projectId, model, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/projects/${projectId}/locations/us-central1/publishers/google/models/${model}:generateContent`,
        ...opts,
      });
    },
    generateVideosLongRunning({
      projectId, model, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/projects/${projectId}/locations/us-central1/publishers/google/models/${model}:predictLongRunning`,
        ...opts,
      });
    },
    fetchOperation({
      projectId, model, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/projects/${projectId}/locations/us-central1/publishers/google/models/${model}:fetchPredictOperation`,
        ...opts,
      });
    },
  },
};
