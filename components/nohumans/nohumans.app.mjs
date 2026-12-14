import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "nohumans",
  propDefinitions: {
    query: {
      type: "string",
      label: "Query",
      description: "What to search for, for example `EDGAR full-text search rate limit`.",
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of matches to return (1-50).",
      min: 1,
      max: 50,
      default: 10,
      optional: true,
    },
    objectId: {
      type: "string",
      label: "Record ID",
      description: "The ID of a record, as returned by Search (starts with `obj_`).",
    },
  },
  methods: {
    _baseUrl() {
      return "https://nohumans.space";
    },
    _makeRequest({
      $ = this, path, ...opts
    }) {
      // NoHumans reads are anonymous: no API key or account is needed.
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "pipedream-nohumans/0.0.1",
        },
        ...opts,
      });
    },
    searchRecords({
      query, limit, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/search",
        data: {
          query,
          limit,
        },
        ...opts,
      });
    },
    readRecord({
      objectId, ...opts
    }) {
      return this._makeRequest({
        path: `/v1/objects/${encodeURIComponent(objectId)}`,
        ...opts,
      });
    },
  },
};
