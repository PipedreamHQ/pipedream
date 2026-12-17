import {
  axios, ConfigurationError,
} from "@pipedream/platform";
import utils from "./common/utils.mjs";

export default {
  type: "app",
  app: "google_vertex_ai",
  propDefinitions: {
    projectId: {
      type: "string",
      label: "Project ID",
      description: "Identifier of a project",
      async options({ prevContext }) {
        const params = prevContext.nextPageToken
          ? {
            pageToken: prevContext.nextPageToken,
          }
          : {};
        const {
          projects, nextPageToken,
        } = await this.listProjects({
          params,
        });
        const options = projects?.map(({
          projectId: value, name: label,
        }) => ({
          value,
          label,
        })) || [];
        return {
          options,
          context: {
            nextPageToken,
          },
        };
      },
    },
    model: {
      type: "string",
      label: "Model",
      description: "ID of a Veo video model, e.g. `veo-3.1-fast-generate-001`. Leave blank to use the newest standard Veo model. Use **List Video Models** to get valid IDs. A saved ID of a retired model fails at Google; pick a current one.",
      optional: true,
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
    async listVideoModels({ $ } = {}) {
      const maxPages = 10;
      const ids = [];
      const entries = {};
      let pageToken;
      for (let page = 0; page < maxPages; page++) {
        const {
          publisherModels, nextPageToken,
        } = await this.listPublisherModels({
          $,
          params: {
            pageSize: 100,
            ...(pageToken && {
              pageToken,
            }),
          },
        });
        for (const entry of publisherModels || []) {
          const id = entry.name?.split("/").pop();
          if (utils.parseVeoModel(id) && !entries[id]) {
            entries[id] = entry;
            ids.push(id);
          }
        }
        if (!nextPageToken) {
          break;
        }
        pageToken = nextPageToken;
      }
      return utils.sortVideoModels(ids).map((id) => entries[id]);
    },
    async getLatestVideoModel({ $ } = {}) {
      const models = await this.listVideoModels({
        $,
      });
      const ids = models.map(({ name }) => name.split("/").pop());
      const latest = utils.pickLatestVideoModel(ids);
      if (!latest) {
        throw new ConfigurationError("No Veo video model was found. Set the Model prop to a model ID, e.g. `veo-3.1-generate-001`.");
      }
      return latest;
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
        path: `/projects/${encodeURIComponent(projectId)}/locations/us-central1/publishers/google/models/${encodeURIComponent(model)}:predictLongRunning`,
        ...opts,
      });
    },
    fetchOperation({
      projectId, model, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/projects/${encodeURIComponent(projectId)}/locations/us-central1/publishers/google/models/${encodeURIComponent(model)}:fetchPredictOperation`,
        ...opts,
      });
    },
  },
};
