import app from "../../class_action_hero.app.mjs";

export default {
  key: "class_action_hero-list-settlements",
  name: "List Settlements",
  description: "List open US class action settlements currently accepting claims, with optional filters for state, proof requirement, claim deadline, and name search. [See the documentation](https://classactionhero.app/api/)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    apiKey: {
      propDefinition: [
        app,
        "apiKey",
      ],
    },
    state: {
      propDefinition: [
        app,
        "state",
      ],
    },
    proof: {
      propDefinition: [
        app,
        "proof",
      ],
    },
    deadlineBefore: {
      propDefinition: [
        app,
        "deadlineBefore",
      ],
    },
    deadlineAfter: {
      propDefinition: [
        app,
        "deadlineAfter",
      ],
    },
    query: {
      propDefinition: [
        app,
        "query",
      ],
    },
    sort: {
      propDefinition: [
        app,
        "sort",
      ],
    },
    limit: {
      propDefinition: [
        app,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const params = {};
    if (this.state) params.state = this.state.toUpperCase();
    if (this.proof) params.proof = this.proof;
    if (this.deadlineBefore) params.deadline_before = this.deadlineBefore;
    if (this.deadlineAfter) params.deadline_after = this.deadlineAfter;
    if (this.query) params.q = this.query;
    if (this.sort) params.sort = this.sort;
    if (this.limit) params.limit = this.limit;

    const response = await this.app.listSettlements({
      $,
      params,
      apiKey: this.apiKey,
    });

    const settlements = response?.settlements || [];
    const total = response?.query?.total ?? response?.count ?? settlements.length;
    $.export("$summary", `Found ${total} settlement${total === 1
      ? ""
      : "s"}; returned ${settlements.length}`);
    return response;
  },
};
