import bulko from "../../bulko.app.mjs";

export default {
  key: "bulko-check-suppression",
  name: "Check Suppression",
  description: "Check whether an address is on your suppression list (unsubscribed, hard bounce or complaint) and will be rejected. [See the documentation](https://bulko.io/api/v1/openapi.yaml)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
      email, suppressed, type,
    } = await this.bulko.checkSuppression({
      $,
      params: {
        email: this.email.trim(),
      },
    });
    $.export("$summary", suppressed
      ? `${email} is suppressed (${type})`
      : `${email} is not suppressed`);
    return {
      email,
      suppressed,
      type,
    };
  },
};
