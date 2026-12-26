import { ConfigurationError } from "@pipedream/platform";
import app from "../../class_action_hero.app.mjs";

export default {
  key: "class_action_hero-verify-settlement",
  name: "Verify Settlement",
  description: "Check whether a settlement is real and currently tracked by Class Action Hero, by settlement name or official claim-site URL. Returns its status, claim deadline, administrator, and official claim URL when found. [See the documentation](https://classactionhero.app/api/)",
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
      optional: true,
    },
    claimUrl: {
      propDefinition: [
        app,
        "claimUrl",
      ],
    },
  },
  async run({ $ }) {
    if (!this.settlementName && !this.claimUrl) {
      throw new ConfigurationError("Provide a Settlement Name or a Claim Site URL to verify.");
    }

    const params = {};
    if (this.settlementName) params.name = this.settlementName;
    if (this.claimUrl) params.url = this.claimUrl;

    const response = await this.app.verifySettlement({
      $,
      params,
      apiKey: this.apiKey,
    });

    if (response?.found) {
      $.export("$summary", `Found "${response.name}" - status: ${response.status}, deadline: ${response.deadline || "not published"}`);
    } else {
      $.export("$summary", `No matching settlement found for ${this.settlementName || this.claimUrl}`);
    }
    return response;
  },
};
