import zerobounce from "../../zerobounce.app.mjs";

export default {
  key: "zerobounce-get-credits",
  name: "Get Credit Balance",
  description: "Returns the number of credits left on your ZeroBounce account. [See the documentation](https://www.zerobounce.net/docs/email-validation-api-quickstart/v2-credit-balance)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    zerobounce,
  },
  async run({ $ }) {
    const response = await this.zerobounce.getCredits({
      $,
    });
    // An invalid API key is answered with Credits -1 rather than an error status.
    if (Number(response.Credits) === -1) {
      throw new Error("ZeroBounce: Invalid API key");
    }
    $.export("$summary", `${response.Credits} credits remaining`);
    return response;
  },
};
