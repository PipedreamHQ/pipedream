import agentapigate from "../../agentapigate.app.mjs";

export default {
  key: "agentapigate-search-web",
  name: "Search Web",
  description: "Search real-time Google Web SERP results with LLM-ready output compression. [See the documentation](https://agentapigate.ai/docs)",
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
      label: "Search Query",
      description: "Keywords or operators to search on Google Web (e.g. `Model Context Protocol AI agent`).",
    },
    limit: {
      propDefinition: [
        agentapigate,
        "limit",
      ],
      max: 30,
      description: "Maximum number of search results to return from 1 to 30 (e.g. `10`).",
    },
    gl: {
      type: "string",
      label: "Country Code",
      description: "Two-letter country code (e.g. `us`, `gb`, `de`, `jp`).",
      optional: true,
      default: "us",
    },
    hl: {
      type: "string",
      label: "Language Code",
      description: "Interface language code (e.g. `en`, `es`, `de`).",
      optional: true,
      default: "en",
    },
    format: {
      propDefinition: [
        agentapigate,
        "format",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.agentapigate.searchWeb({
      $,
      params: {
        q: this.query,
        limit: this.limit,
        gl: this.gl,
        hl: this.hl,
        format: this.format,
      },
    });
    $.export("$summary", `Successfully searched Google Web for "${this.query}"`);
    return response;
  },
};
