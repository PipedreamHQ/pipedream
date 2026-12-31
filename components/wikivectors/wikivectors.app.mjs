import { axios } from "@pipedream/platform";
import { resolveApiKey } from "./common/utils.mjs";

export default {
  type: "app",
  app: "wikivectors",
  propDefinitions: {
    query: {
      type: "string",
      label: "Query",
      description: "Plain-English search query or question for English Wikipedia.",
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of paragraphs to return (1-20).",
      optional: true,
      min: 1,
      max: 20,
    },
    rerank: {
      type: "boolean",
      label: "Rerank",
      description: "Use cross-encoder reranking for higher precision (default: true).",
      optional: true,
    },
    onePerPage: {
      type: "boolean",
      label: "One Per Page",
      description: "Return at most one paragraph per Wikipedia article.",
      optional: true,
    },
    maxAgeDays: {
      type: "integer",
      label: "Max Age (Days)",
      description: "Only include Wikipedia articles modified within this many days.",
      optional: true,
      min: 1,
    },
    minMatch: {
      type: "string",
      label: "Minimum Match Score",
      description: "Minimum similarity threshold between 0 and 1 (for example, 0.5).",
      optional: true,
    },
    maxChars: {
      type: "integer",
      label: "Max Characters",
      description: "Maximum total characters of paragraph text to return.",
      optional: true,
      min: 100,
    },
    options: {
      type: "string[]",
      label: "Answer Options",
      description: "Optional list of allowed choices for multiple-choice answers.",
      optional: true,
    },
    titles: {
      type: "string[]",
      label: "Page Titles",
      description: "One or more exact English Wikipedia page titles (for example, Ada Lovelace).",
      optional: true,
    },
    wikidataIds: {
      type: "string[]",
      label: "Wikidata IDs",
      description: "One or more Wikidata item IDs (for example, Q7259). Provide either Page Titles or Wikidata IDs, not both.",
      optional: true,
    },
    full: {
      type: "boolean",
      label: "Full Page",
      description: "Include all sections and paragraphs in order (up to 5 pages).",
      optional: true,
    },
    asOf: {
      type: "string",
      label: "As Of Date",
      description: "Historical Wikipedia date in YYYY-MM-DD format (for example, 2020-06-01).",
      optional: true,
    },
    title: {
      type: "string",
      label: "Page Title",
      description: "Exact English Wikipedia page title (for example, Ada Lovelace).",
    },
  },
  methods: {
    _baseUrl() {
      return "https://wikivectors.com/v1";
    },
    _headers() {
      return {
        "Authorization": `Bearer ${resolveApiKey(this.$auth)}`,
        "Content-Type": "application/json",
        "Accept": "application/json",
      };
    },
    _makeRequest({
      $ = this,
      path,
      ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(),
        ...opts,
      });
    },
    searchWikipedia(args = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/search",
        ...args,
      });
    },
    answerQuestion(args = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/answer",
        ...args,
      });
    },
    getPages(args = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/pages",
        ...args,
      });
    },
    getPageFacts({
      title,
      ...args
    } = {}) {
      return this._makeRequest({
        method: "GET",
        path: `/pages/${encodeURIComponent(title)}/facts`,
        ...args,
      });
    },
  },
};
