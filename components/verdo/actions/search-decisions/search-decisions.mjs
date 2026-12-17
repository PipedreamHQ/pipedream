import verdo from "../../verdo.app.mjs";

export default {
  key: "verdo-search-decisions",
  name: "Search Decisions",
  description: "Searches the workspace's decided decisions on a similar question. Results are records for reference, never approval to repeat a decision (`execution_authorized` is always false). [See the documentation](https://verdo.ink/docs/api)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    verdo,
    query: {
      propDefinition: [
        verdo,
        "query",
      ],
      description: "Words from the question, e.g. `vendor contract`.",
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "How many results to return, from 1 to 10, e.g. `5`.",
      min: 1,
      max: 10,
      default: 5,
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.verdo.searchPastDecisions({
      $,
      params: {
        query: this.query,
        limit: this.limit,
      },
    });
    const n = response.decisions?.length ?? 0;
    $.export("$summary", `Found ${n} past decision${n === 1
      ? ""
      : "s"}`);
    return response;
  },
};
