import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-validate-iban",
  name: "Validate IBAN",
  description: "Validate an IBAN's structure (country format and check digits). Charges 1 credit. [See the documentation](https://onomark.com/developers/)",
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
    iban: {
      propDefinition: [
        onomark,
        "iban",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.onomark.validateIban({
      $,
      data: {
        iban: this.iban,
      },
    });
    $.export("$summary", `Successfully validated IBAN ${this.iban} — valid: ${response.data?.valid ?? "unknown"}; ${response.credits_charged} credit charged, balance ${response.balance_after}`);
    return response;
  },
};
