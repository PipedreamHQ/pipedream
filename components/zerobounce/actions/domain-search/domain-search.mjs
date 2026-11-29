import zerobounce from "../../zerobounce.app.mjs";
import { ConfigurationError } from "@pipedream/platform";

export default {
  key: "zerobounce-domain-search",
  name: "Domain Search",
  description: "Returns the email address formats used at a domain or company, such as `first.last`, with a confidence level for each. A successful search uses 20 credits or one subscription query; an undetermined result costs nothing. [See the documentation](https://www.zerobounce.net/docs/domain-search-api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    zerobounce,
    domain: {
      propDefinition: [
        zerobounce,
        "domain",
      ],
    },
    companyName: {
      propDefinition: [
        zerobounce,
        "companyName",
      ],
    },
  },
  async run({ $ }) {
    if (!this.domain === !this.companyName) {
      throw new ConfigurationError("Provide either **Domain** or **Company Name**");
    }
    const response = await this.zerobounce.guessFormat({
      $,
      params: {
        domain: this.domain,
        company_name: this.companyName,
      },
    });
    $.export("$summary", response.format
      ? `Most likely format for ${response.domain || this.domain || this.companyName}: ${response.format} (${response.confidence} confidence)`
      : `No format found${response.failure_reason
        ? `: ${response.failure_reason}`
        : ""}`);
    return response;
  },
};
