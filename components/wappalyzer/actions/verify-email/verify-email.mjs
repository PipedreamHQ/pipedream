import wappalyzer from "../../wappalyzer.app.mjs";

export default {
  key: "wappalyzer-verify-email",
  name: "Verify Email",
  description: "Check the deliverability of an email address with API v3. [See the documentation](https://www.wappalyzer.com/docs/api/v3/verify)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    wappalyzer,
    email: {
      type: "string",
      label: "Email Address",
      description: "The email to verify, such as sales@store.example.",
    },
    idempotencyKey: {
      propDefinition: [
        wappalyzer,
        "idempotencyKey",
      ],
    },
  },
  async run({ $ }) {
    const result = await this.wappalyzer.postV3({
      $,
      path: "verify",
      data: {
        emails: [this.email],
      },
      idempotencyKey: this.idempotencyKey,
    });
    $.export("$summary", "Completed Wappalyzer verify email request.");
    return result;
  },
};
