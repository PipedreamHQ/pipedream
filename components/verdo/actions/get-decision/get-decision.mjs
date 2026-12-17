import verdo from "../../verdo.app.mjs";

export default {
  key: "verdo-get-decision",
  name: "Get Decision",
  description: "Gets a decision's status, outcome and vote breakdown. [See the documentation](https://verdo.ink/docs/api)",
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
    decisionId: {
      propDefinition: [
        verdo,
        "decisionId",
      ],
    },
  },
  async run({ $ }) {
    const { decision } = await this.verdo.getDecision({
      $,
      decisionId: this.decisionId,
    });
    $.export("$summary", decision.outcome
      ? `Decision ${decision.decision_id} is ${decision.status}: ${decision.outcome}`
      : `Decision ${decision.decision_id} is ${decision.status}`);
    return decision;
  },
};
