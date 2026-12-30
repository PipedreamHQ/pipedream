import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-validate-vat",
  name: "Validate VAT",
  description: "Validate an EU VAT number. Charges 1 credit. [See the documentation](https://onomark.com/developers/)",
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
    vatCountryCode: {
      propDefinition: [
        onomark,
        "vatCountryCode",
      ],
    },
    vatNumber: {
      propDefinition: [
        onomark,
        "vatNumber",
      ],
    },
    requesterCountryCode: {
      propDefinition: [
        onomark,
        "requesterCountryCode",
      ],
    },
    requesterVatNumber: {
      propDefinition: [
        onomark,
        "requesterVatNumber",
      ],
    },
  },
  async run({ $ }) {
    const data = {
      country_code: this.vatCountryCode,
      vat_number: this.vatNumber,
    };
    if (this.requesterCountryCode) {
      data.requester_country_code = this.requesterCountryCode;
    }
    if (this.requesterVatNumber) {
      data.requester_vat_number = this.requesterVatNumber;
    }
    const response = await this.onomark.validateVat({
      $,
      data,
    });
    $.export("$summary", `Successfully validated VAT ${this.vatCountryCode}${this.vatNumber} — valid: ${response.data?.valid ?? "unknown"}; ${response.credits_charged} credit charged, balance ${response.balance_after}`);
    return response;
  },
};
