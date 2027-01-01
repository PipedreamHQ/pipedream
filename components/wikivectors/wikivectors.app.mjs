import { axios } from "@pipedream/platform";
import { resolveApiKey } from "./common/utils.mjs";

export default {
  type: "app",
  app: "wikivectors",
  propDefinitions: {
    query: {
      type: "string",
      label: "Query",
      description: "Plain-English search query or question for English Wikipedia, e.g. `What causes the northern lights?`.",
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of paragraphs to return (1-20), e.g. `5`.",
      optional: true,
      min: 1,
      max: 20,
    },
    rerank: {
      type: "boolean",
      label: "Rerank",
      description: "Use cross-encoder reranking for higher precision (default: true), e.g. `true`.",
      optional: true,
    },
    onePerPage: {
      type: "boolean",
      label: "One Per Page",
      description: "Return at most one paragraph per Wikipedia article, e.g. `true`.",
      optional: true,
    },
    maxAgeDays: {
      type: "integer",
      label: "Max Age (Days)",
      description: "Only include Wikipedia articles modified within this many days, e.g. `30`.",
      optional: true,
      min: 1,
    },
    minMatch: {
      type: "string",
      label: "Minimum Match Score",
      description: "Minimum similarity threshold between 0 and 1, e.g. `0.5`.",
      optional: true,
    },
    maxChars: {
      type: "integer",
      label: "Max Characters",
      description: "Maximum total characters of paragraph text to return (200-50000), e.g. `4000`.",
      optional: true,
      min: 200,
      max: 50000,
    },
    options: {
      type: "string[]",
      label: "Answer Options",
      description: "Optional list of allowed choices for multiple-choice answers, e.g. `[\"Yes\", \"No\"]`.",
      optional: true,
    },
    titles: {
      type: "string[]",
      label: "Page Titles",
      description: "One or more exact English Wikipedia page titles from the **Search Wikipedia** action (`results[].title`), e.g. `[\"Ada Lovelace\", \"Alan Turing\"]`.",
      optional: true,
    },
    wikidataIds: {
      type: "string[]",
      label: "Wikidata IDs",
      description: "One or more Wikidata item IDs from the **Search Wikipedia** action (`results[].wikidata_id`), e.g. `[\"Q7259\"]`. Provide either Page Titles or Wikidata IDs, not both.",
      optional: true,
    },
    full: {
      type: "boolean",
      label: "Full Page",
      description: "Include all sections and paragraphs in order (up to 5 pages), e.g. `false`.",
      optional: true,
    },
    asOf: {
      type: "string",
      label: "As Of Date",
      description: "Historical Wikipedia date in YYYY-MM-DD format, e.g. `2020-06-01`.",
      optional: true,
    },
    title: {
      type: "string",
      label: "Page Title",
      description: "Exact English Wikipedia page title from the **Search Wikipedia** action (`results[].title`), e.g. `Ada Lovelace`.",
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
