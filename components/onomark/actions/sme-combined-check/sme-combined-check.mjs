import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-sme-combined-check",
  name: "SME Combined Check",
  description: "Run the SME combined check in one call: EU VAT number validation, IBAN structure validation, email format and mail server check, plus company data. Charges 20 credits. [See the documentation](https://onomark.com/developers/)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    onomark,
    vatCountryCode: {
      type: "string",
      label: "VAT Country Code",
      description: "EU member state code of the VAT number to check. Example: `IE`",
    },
    vatNumber: {
      type: "string",
      label: "VAT Number",
      description: "The VAT number without the country prefix. Example: `6388047V`",
    },
    requesterCountryCode: {
      type: "string",
      label: "Requester Country Code",
      description: "Optional. Your own country code. Provide together with your VAT number to receive the official consultation number. Example: `ES`",
      optional: true,
    },
    requesterVatNumber: {
      type: "string",
      label: "Requester VAT Number",
      description: "Optional. Your own VAT number. It must be a real VAT number: the EU VIES service rejects fictitious requester numbers",
      optional: true,
    },
    iban: {
      type: "string",
      label: "IBAN",
      description: "IBAN, with or without spaces. Example: `DE89 3704 0044 0532 0130 00`",
    },
    email: {
      type: "string",
      label: "Email",
      description: "Email address to check. Mailbox existence is never claimed. Example: `someone@example.com`",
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
    const response = await this.onomark.smeBundle({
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
