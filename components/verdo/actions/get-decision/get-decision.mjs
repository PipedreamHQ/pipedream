import verdo from "../../verdo.app.mjs";

export default {
  key: "verdo-get-decision",
  name: "Get Decision",
  description: "Gets a decision's status, chosen option (`outcome_option_label`), approval level (`authorization.level`) and vote breakdown. `outcome` is the later review verdict, not the chosen option. [See the documentation](https://verdo.ink/docs/api)",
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
    $.export("$summary", decision.outcome_option_label
      ? `Decision ${decision.decision_id} is ${decision.status}: ${decision.outcome_option_label}`
      : `Decision ${decision.decision_id} is ${decision.status}`);
    return decision;
  },
};
