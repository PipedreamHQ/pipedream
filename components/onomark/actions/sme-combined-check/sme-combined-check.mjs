import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-sme-combined-check",
  name: "SME Combined Check",
  description: "Run the SME combined check in one call: EU VAT number validation, IBAN structure validation, email format and mail server check, plus company data. Charges 20 credits. [See the documentation](https://onomark.com/developers/)",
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
    iban: {
      propDefinition: [
        onomark,
        "iban",
      ],
    },
    email: {
      propDefinition: [
        onomark,
        "email",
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
    const vat = {
      country_code: this.vatCountryCode,
      vat_number: this.vatNumber,
    };
    if (this.requesterCountryCode) {
      vat.requester_country_code = this.requesterCountryCode;
    }
    if (this.requesterVatNumber) {
      vat.requester_vat_number = this.requesterVatNumber;
    }
    const response = await this.onomark.runSmeCheck({
      $,
      data: {
        vat,
        iban: this.iban,
        email: this.email,
      },
    });
    $.export("$summary", `Successfully ran the SME combined check for ${this.email} — ${response.credits_charged} credits charged, balance ${response.balance_after}`);
    return response;
  },
};
