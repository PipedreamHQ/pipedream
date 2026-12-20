import seltz from "../../seltz.app.mjs";

export default {
  key: "seltz-search",
  name: "Search",
  description: "Search the web with Seltz and get back documents with their content. [See the documentation](https://docs.seltz.ai/api-reference/search)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    seltz,
    query: {
      propDefinition: [
        seltz,
        "query",
      ],
    },
    scope: {
      propDefinition: [
        seltz,
        "scope",
      ],
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "Maximum number of documents to return. Defaults to `10`. Example: `5`",
      optional: true,
      min: 1,
    },
    fromDate: {
      type: "string",
      label: "From Date",
      description: "Only results published on or after this point, in UTC: a date such as `2025-10-28`, a datetime, or an offset such as `now-7d`",
      optional: true,
    },
    toDate: {
      type: "string",
      label: "To Date",
      description: "Only results published on or before this point, in the same formats as **From Date**. Example: `2025-12-31`",
      optional: true,
    },
    includeDomains: {
      type: "string[]",
      label: "Include Domains",
      description: "Return only results from these domains. Example: `[\"wikipedia.org\", \"arxiv.org\"]`",
      optional: true,
    },
    excludeDomains: {
      type: "string[]",
      label: "Exclude Domains",
      description: "Leave out results from these domains. Example: `[\"reddit.com\"]`",
      optional: true,
    },
    tier: {
      type: "string",
      label: "Tier",
      description: "`pro` (the default) adds a ranking stage for higher precision, `base` is faster. Example: `base`",
      options: [
        "pro",
        "base",
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.seltz.searchDocuments({
      $,
      data: {
        query: this.query,
        scope: this.scope,
        max_results: this.maxResults,
        from_date: this.fromDate,
        to_date: this.toDate,
        include_domains: this.includeDomains,
        exclude_domains: this.excludeDomains,
        tier: this.tier,
      },
    });
    const count = response.documents?.length ?? 0;
    $.export("$summary", `Successfully found ${count} document${count === 1
      ? ""
      : "s"}`);
    return response.documents ?? [];
  },
};
