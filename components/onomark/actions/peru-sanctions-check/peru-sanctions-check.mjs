import { ConfigurationError } from "@pipedream/platform";
import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-peru-sanctions-check",
  name: "Peru Sanctions Check",
  description: "Check a document number and/or a name against Peru's five official debarment and sanctions lists. A `no_match` verdict means only that there is no match in those five lists at their stated dates — it is not a general clearance. Possible (unconfirmed) matches are returned separately from confirmed ones. Charges 20 credits. [See the documentation](https://onomark.com/developers/)",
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
    document: {
      type: "string",
      label: "Document",
      description: "Document number issued in Peru — RUC (from the SUNAT tax registry) or DNI (from the RENIEC civil registry); digits only or with separators, at least 8 digits. Provide the document and/or the name. Example: `20100994128`",
      optional: true,
    },
    name: {
      type: "string",
      label: "Name",
      description: "Person or company name (normalised matching — case and accents are ignored). Provide the document and/or the name. Example: `CONSTRUCTORA DOS DE MAYO S.A.`",
      optional: true,
    },
  },
  async run({ $ }) {
    if (!this.document && !this.name) {
      throw new ConfigurationError("Provide the document number and/or the name.");
    }
    const data = {};
    if (this.document) {
      data.document = this.document;
    }
    if (this.name) {
      data.name = this.name;
    }
    const response = await this.onomark.checkPeSanctions({
      $,
      data,
    });
    $.export("$summary", `Successfully checked ${this.document ?? this.name} against Peru's five lists — verdict: ${response.data?.verdict ?? "unknown"}; ${response.credits_charged} credits charged, balance ${response.balance_after}`);
    return response;
  },
};
