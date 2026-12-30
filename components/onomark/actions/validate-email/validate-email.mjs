import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-validate-email",
  name: "Validate Email",
  description: "Check an email address's format and mail server. Mailbox existence is never claimed. Charges 1 credit. [See the documentation](https://onomark.com/developers/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    onomark,
    email: {
      propDefinition: [
        onomark,
        "email",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.onomark.validateEmail({
      $,
      data: {
        email: this.email,
      },
    });
    $.export("$summary", `Successfully checked ${this.email} — ${response.credits_charged} credit charged, balance ${response.balance_after}`);
    return response;
  },
};
