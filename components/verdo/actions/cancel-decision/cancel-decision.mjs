import verdo from "../../verdo.app.mjs";

export default {
  key: "verdo-cancel-decision",
  name: "Cancel Decision",
  description: "Withdraws a draft or active decision that this API key created. Cancelling decides nothing. [See the documentation](https://verdo.ink/docs/api)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    verdo,
    decisionId: {
      propDefinition: [
        verdo,
        "decisionId",
      ],
    },
    reason: {
      type: "string",
      label: "Reason",
      description: "Why the decision is withdrawn, at most 500 characters, e.g. `Duplicate of an earlier decision`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.verdo.cancelDecision({
      $,
      decisionId: this.decisionId,
      data: this.reason
        ? {
          reason: this.reason,
        }
        : {},
    });
    $.export("$summary", `Decision ${response.id} is now ${response.status}`);
    return response;
  },
};
