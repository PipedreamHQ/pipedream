import { axios } from "@pipedream/platform";
import {
  BASE_URL, DEFAULT_MAX_RESULTS,
} from "./common/constants.mjs";

export default {
  type: "app",
  app: "google_bigquery_oauth",
  propDefinitions: {
    projectId: {
      type: "string",
      label: "Project ID",
      description: "The ID of the Google Cloud project, e.g. `my-project-123456`. Use **List Projects** to find it (the `projectReference.projectId` field). For **Execute SQL Query** this is the project billed for the query job.",
    },
    datasetId: {
      type: "string",
      label: "Dataset ID",
      description: "The ID of the dataset, e.g. `sales_data`. Use **List Datasets** with the same `projectId` to find it (the `datasetReference.datasetId` field).",
    },
    tableId: {
      type: "string",
      label: "Table ID",
      description: "The ID of the table or view, e.g. `orders`. Must belong to the dataset given in `datasetId`. Use **List Tables** to find it (the `tableReference.tableId` field).",
    },
    jobId: {
      type: "string",
      label: "Job ID",
      description: "The ID of the BigQuery job, e.g. `job_Yp3kT0xAbCdEfGhIjKlMnOpQr`. It is returned as `jobId` by **Execute SQL Query**.",
    },
    location: {
      type: "string",
      label: "Location",
      description: "The geographic location of the job, e.g. `US`, `EU` or `us-central1`. Required for jobs outside the `US` and `EU` multi-regions. Use the `location` returned by **Execute SQL Query**.",
      optional: true,
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: `Maximum number of items to return in one call, e.g. \`50\`. Defaults to \`${DEFAULT_MAX_RESULTS}\`. If more exist, the response includes \`nextPageToken\`.`,
      min: 1,
      default: DEFAULT_MAX_RESULTS,
      optional: true,
    },
    pageToken: {
      type: "string",
      label: "Page Token",
      description: "Token for the next page of results, e.g. `BHYHDEN5HSAB`. Pass the `nextPageToken` value from the previous response. Omit for the first page.",
      optional: true,
    },
  },
  methods: {
    _makeRequest({
      $ = this, headers, ...opts
    }) {
      return axios($, {
        baseURL: BASE_URL,
        headers: {
          Authorization: `Bearer ${this.$auth.oauth_access_token}`,
          ...headers,
        },
        ...opts,
      });
    },
    _projectPath(projectId) {
      return `/projects/${encodeURIComponent(projectId)}`;
    },
    _tablePath({
      projectId, datasetId, tableId,
    }) {
      return `${this._projectPath(projectId)}/datasets/${encodeURIComponent(datasetId)}/tables/${encodeURIComponent(tableId)}`;
    },
    listProjects(opts = {}) {
      return this._makeRequest({
        url: "/projects",
        ...opts,
      });
    },
    listDatasets({
      projectId, ...opts
    }) {
      return this._makeRequest({
        url: `${this._projectPath(projectId)}/datasets`,
        ...opts,
      });
    },
    listTables({
      projectId, datasetId, ...opts
    }) {
      return this._makeRequest({
        url: `${this._projectPath(projectId)}/datasets/${encodeURIComponent(datasetId)}/tables`,
        ...opts,
      });
    },
    getTable({
      projectId, datasetId, tableId, ...opts
    }) {
      return this._makeRequest({
        url: this._tablePath({
          projectId,
          datasetId,
          tableId,
        }),
        ...opts,
      });
    },
    listTableData({
      projectId, datasetId, tableId, ...opts
    }) {
      return this._makeRequest({
        url: `${this._tablePath({
          projectId,
          datasetId,
          tableId,
        })}/data`,
        ...opts,
      });
    },
    insertRows({
      projectId, datasetId, tableId, ...opts
    }) {
      return this._makeRequest({
        url: `${this._tablePath({
          projectId,
          datasetId,
          tableId,
        })}/insertAll`,
        ...opts,
        method: "POST",
      });
    },
    runQuery({
      projectId, ...opts
    }) {
      return this._makeRequest({
        url: `${this._projectPath(projectId)}/queries`,
        ...opts,
        method: "POST",
      });
    },
    getQueryResults({
      projectId, jobId, ...opts
    }) {
      return this._makeRequest({
        url: `${this._projectPath(projectId)}/queries/${encodeURIComponent(jobId)}`,
        ...opts,
      });
    },
    getJob({
      projectId, jobId, ...opts
    }) {
      return this._makeRequest({
        url: `${this._projectPath(projectId)}/jobs/${encodeURIComponent(jobId)}`,
        ...opts,
      });
    },
    cancelJob({
      projectId, jobId, ...opts
    }) {
      return this._makeRequest({
        url: `${this._projectPath(projectId)}/jobs/${encodeURIComponent(jobId)}/cancel`,
        ...opts,
        method: "POST",
      });
    },
  },
};
