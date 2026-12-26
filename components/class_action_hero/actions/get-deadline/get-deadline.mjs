import app from "../../class_action_hero.app.mjs";

export default {
  key: "class_action_hero-get-deadline",
  name: "Get Settlement Deadline",
  description: "Look up the claim deadline for a settlement by name. Returns the deadline, its status (open or closed), and the official claim URL when the settlement is tracked by Class Action Hero. [See the documentation](https://classactionhero.app/api/)",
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
    settlementName: {
      propDefinition: [
        app,
        "settlementName",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.verifySettlement({
      $,
      params: {
        name: this.settlementName,
      },
      apiKey: this.apiKey,
    });

    if (!response?.found) {
      $.export("$summary", `No deadline found - "${this.settlementName}" is not tracked`);
      return {
        found: false,
        query: this.settlementName,
      };
    }

    $.export("$summary", `"${response.name}" claim deadline: ${response.deadline || "not published"} (status: ${response.status})`);
    return {
      found: true,
      name: response.name,
      deadline: response.deadline || null,
      status: response.status,
      official_claim_url: response.official_claim_url || null,
      administrator: response.administrator || null,
      cah_url: response.cah_url || null,
    };
  },
};
