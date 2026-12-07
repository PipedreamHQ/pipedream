import bulko from "../../bulko.app.mjs";

export default {
  key: "bulko-verify-email",
  name: "Verify Email Address",
  description: "Verify one email address in real time and get a status, score and risk flags. Uses 1 verification credit; unknown results are refunded. [See the documentation](https://bulko.io/api/v1/openapi.yaml)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    bulko,
    email: {
      propDefinition: [
        bulko,
        "email",
      ],
    },
  },
  async run({ $ }) {
    const {
      result, credits_left: creditsLeft,
    } = await this.bulko.verifyEmail({
      $,
      data: {
        email: this.email.trim(),
      },
    });
    $.export("$summary", `Verified ${result.email}: ${result.status}`);
    return {
      ...result,
      credits_left: creditsLeft,
    };
  },
};
