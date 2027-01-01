import wikivectors from "../../wikivectors.app.mjs";
import {
  cleanObject,
  parseMinMatch,
} from "../../common/utils.mjs";

export default {
  key: "wikivectors-search-wikipedia",
  name: "Search Wikipedia",
  description: "Search current English Wikipedia in plain English and return ranked paragraphs with CC BY-SA 4.0 revision permalinks. [See the documentation](https://wikivectors.com/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    wikivectors,
    query: {
      propDefinition: [
        wikivectors,
        "query",
      ],
    },
    limit: {
      propDefinition: [
        wikivectors,
        "limit",
      ],
    },
    rerank: {
      propDefinition: [
        wikivectors,
        "rerank",
      ],
    },
    onePerPage: {
      propDefinition: [
        wikivectors,
        "onePerPage",
      ],
    },
    maxAgeDays: {
      propDefinition: [
        wikivectors,
        "maxAgeDays",
      ],
    },
    minMatch: {
      propDefinition: [
        wikivectors,
        "minMatch",
      ],
    },
    maxChars: {
      propDefinition: [
        wikivectors,
        "maxChars",
      ],
    },
  },
  async run({ $ }) {
    const query = typeof this.query === "string"
      ? this.query.trim()
      : "";
    if (!query) {
      throw new Error("Query is required.");
    }
    const minMatch = parseMinMatch(this.minMatch);
    const response = await this.wikivectors.searchWikipedia({
      $,
      data: cleanObject({
        query,
        limit: this.limit,
        rerank: this.rerank,
        one_per_page: this.onePerPage,
        max_age_days: this.maxAgeDays,
        min_match: minMatch,
        max_chars: this.maxChars,
      }),
    });
    const results = Array.isArray(response?.results)
      ? response.results
      : [];
    const noun = results.length === 1
      ? "paragraph"
      : "paragraphs";
    $.export("$summary", `Found ${results.length} Wikipedia ${noun} for "${query}"`);
    return response;
  },
};
