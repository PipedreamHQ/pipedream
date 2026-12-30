import { ConfigurationError } from "@pipedream/platform";
import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-uk-company-lookup",
  name: "UK Company Lookup",
  description: "Look up a UK company in the companies register by exact number or exact name, with persons with significant control and live officers. Dissolved companies are not in the register snapshot: a dissolved company answers `found: false` with similar names. Charges 50 credits. [See the documentation](https://onomark.com/developers/)",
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
    companyNumber: {
      type: "string",
      label: "Company Number",
      description: "Exact company number assigned by Companies House, the UK companies register (leading zeros are restored). Takes priority over the name. Provide the company number or the company name. Example: `01611684`",
      optional: true,
    },
    companyName: {
      type: "string",
      label: "Company Name",
      description: "Exact company name as registered at Companies House (normalised matching — case and punctuation are ignored). Provide the company number or the company name. Example: `TESCO PLC`",
      optional: true,
    },
  },
  async run({ $ }) {
    if (!this.companyNumber && !this.companyName) {
      throw new ConfigurationError("Provide the company number or the company name.");
    }
    const data = {};
    if (this.companyNumber) {
      data.company_number = this.companyNumber;
    }
    if (this.companyName) {
      data.name = this.companyName;
    }
    const response = await this.onomark.lookupUkCompany({
      $,
      data,
    });
    const found = response.data?.found
      ? `found "${response.data.name ?? this.companyName ?? this.companyNumber}"`
      : "not found in the register snapshot";
    $.export("$summary", `Successfully looked up UK company ${this.companyNumber ?? this.companyName} — ${found}; ${response.credits_charged} credits charged, balance ${response.balance_after}`);
    return response;
  },
};
