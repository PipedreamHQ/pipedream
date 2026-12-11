import app from "../../transcriptfetch.app.mjs";

export default {
  key: "transcriptfetch-get-credit-balance",
  name: "Get Credit Balance",
  description: "Returns how many credits your TranscriptFetch account has left. Checking the balance costs nothing. [See the documentation](https://transcriptfetch.com/docs/account/usage)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
  },
  async run({ $ }) {
    const response = await this.app.getCreditBalance({
      $,
    });
    const credits = response?.data?.credits;
    $.export("$summary", typeof credits === "number"
      ? `Successfully fetched the credit balance (${credits} credits)`
      : "Successfully fetched the credit balance");
    return response;
  },
};
