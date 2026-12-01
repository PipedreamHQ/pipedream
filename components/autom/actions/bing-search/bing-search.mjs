import app from "../../autom.app.mjs";

export default {
  key: "autom-bing-search",
  name: "Bing Search",
  description: "Search Bing and return the first page of organic results with their position, title, link and snippet. [See the documentation](https://docs.autom.dev/api-reference/bing/search)",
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
    country: {
      propDefinition: [
        app,
        "country",
      ],
    },
  },
  async run({ $ }) {
    // Bing returns the first page of results: Autom answers 500 when it gets `page`, and `mkt` alone,
    // so the country goes as `cc`.
    const params = {
      query: this.query,
    };
    if (this.country) {
      params.cc = this.country;
    }
    const response = await this.app.searchBing({
      $,
      params,
    });
    $.export("$summary", `Found ${response.organic_results?.length ?? 0} results for "${this.query}"`);
    return response;
  },
};
