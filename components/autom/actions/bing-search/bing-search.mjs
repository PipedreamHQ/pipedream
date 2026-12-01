import app from "../../autom.app.mjs";

export default {
  key: "autom-bing-search",
  name: "Bing Search",
  description: "Search Bing and return organic results with their position, title, link and snippet. [See the documentation](https://docs.autom.dev/api-reference/bing/search)",
  version: "0.0.3",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    app,
    query: {
      propDefinition: [
        app,
        "query",
      ],
    },
    page: {
      type: "integer",
      label: "Page Number",
      description: "Page of results to return, e.g. `2`. Leave it empty for the first page.",
      min: 1,
      optional: true,
    },
  },
  async run({ $ }) {
    const params = {
      query: this.query,
    };
    // Bing gets `page` only when a page is asked for: the first page is the default.
    if (this.page) {
      params.page = this.page;
    }
    const response = await this.app.searchBing({
      $,
      params,
    });
    $.export("$summary", `Found ${response.organic_results?.length ?? 0} results for "${this.query}"`);
    return response;
  },
};
