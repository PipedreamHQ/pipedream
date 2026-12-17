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
      description: "The email to verify, e.g. `sales@store.example`.",
    },
    idempotencyKey: {
      propDefinition: [
        wappalyzer,
        "idempotencyKey",
      ],
    },
  },
  async run({ $ }) {
    const result = await this.wappalyzer.verifyEmail({
      $,
      email: this.email,
      idempotencyKey: this.idempotencyKey,
    });
    $.export("$summary", `Verification for ${this.email}: ${result?.items?.[0]?.status ?? "unknown"}.`);
    return result;
  },
};
