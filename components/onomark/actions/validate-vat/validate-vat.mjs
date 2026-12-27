import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-validate-vat",
  name: "Validate VAT",
  description: "Validate an EU VAT number. Charges 1 credit. [See the documentation](https://onomark.com/developers/)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    onomark,
    countryCode: {
      type: "string",
      label: "Country Code",
      description: "EU member state code of the VAT number. Example: `IE`",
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
  },
  async run({ $ }) {
    const data = {
      country_code: this.countryCode,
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
    $.export("$summary", `Successfully validated VAT ${this.countryCode}${this.vatNumber} — valid: ${response.data?.valid ?? "unknown"}; ${response.credits_charged} credit charged, balance ${response.balance_after}`);
    return response;
  },
};
