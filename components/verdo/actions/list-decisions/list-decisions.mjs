import verdo from "../../verdo.app.mjs";

export default {
  key: "verdo-list-decisions",
  name: "List Decisions",
  description: "Lists up to 25 of the workspace's decisions, newest first, filtered by title text, status, tags or creator. [See the documentation](https://verdo.ink/docs/api)",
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
      optional: true,
    },
    lifecycleStatus: {
      propDefinition: [
        verdo,
        "lifecycleStatus",
      ],
    },
    tags: {
      propDefinition: [
        verdo,
        "tags",
      ],
      description: "Only decisions with any of these tags, e.g. `finance`.",
    },
    sourceAgent: {
      type: "string",
      label: "Created By",
      description: "Only decisions created by this integration or agent name, for example `pipedream`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const csv = (v) => (Array.isArray(v) && v.length
      ? v.join(",")
      : undefined);
    const { decisions = [] } = await this.verdo.listDecisions({
      $,
      params: {
        query: this.query,
        lifecycle_status: csv(this.lifecycleStatus),
        tags: csv(this.tags),
        source_agent: this.sourceAgent,
      },
    });
    $.export("$summary", `Found ${decisions.length} decision${decisions.length === 1
      ? ""
      : "s"}`);
    return decisions;
  },
};
