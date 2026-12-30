import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-recover-result",
  name: "Recover Result",
  description: "Fetch the complete stored result of a charged call by its `usage_id` — for example a logo check that finished after your workflow timed out. Free of charge, as many times as needed within the 7-day retention. [See the documentation](https://onomark.com/developers/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    onomark,
    usageId: {
      propDefinition: [
        onomark,
        "usageId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.onomark.recoverResult({
      $,
      usageId: this.usageId,
    });
    $.export("$summary", `Successfully recovered the stored result of usage_id ${this.usageId} — no charge`);
    return response;
  },
};
