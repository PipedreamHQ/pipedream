import agentapigate from "../../agentapigate.app.mjs";

export default {
  key: "agentapigate-search-reddit-posts",
  name: "Search Reddit Posts",
  description: "Search global Reddit discussions and threads by keyword. [See the documentation](https://agentapigate.ai/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    agentapigate,
    query: {
      type: "string",
      label: "Query",
      description: "Keyword query to search across Reddit posts (e.g. `mcp server`).",
    },
    sort: {
      type: "string",
      label: "Sort",
      description: "Sort order for Reddit search results (e.g. `new`).",
      options: [
        "relevance",
        "new",
        "top",
      ],
      optional: true,
      default: "relevance",
    },
    limit: {
      propDefinition: [
        agentapigate,
        "limit",
      ],
    },
    format: {
      propDefinition: [
        agentapigate,
        "format",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.agentapigate.searchRedditPosts({
      $,
      params: {
        query: this.query,
        sort: this.sort,
        limit: this.limit,
        format: this.format,
      },
    });
    $.export("$summary", `Successfully searched Reddit posts for "${this.query}"`);
    return response;
  },
};
