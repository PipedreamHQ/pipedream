import zerobounce from "../../zerobounce.app.mjs";
import { ConfigurationError } from "@pipedream/platform";

export default {
  key: "zerobounce-find-email",
  name: "Find Email",
  description: "Finds a person's email address from their name and a domain or company name. A successful search uses 20 credits or one subscription query; an undetermined result costs nothing. [See the documentation](https://www.zerobounce.net/docs/email-finder-api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    zerobounce,
    firstName: {
      type: "string",
      label: "First Name",
      description: "The person's first name",
    },
    middleName: {
      type: "string",
      label: "Middle Name",
      description: "The person's middle name",
      optional: true,
    },
    lastName: {
      type: "string",
      label: "Last Name",
      description: "The person's last name",
      optional: true,
    },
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
        first_name: this.firstName,
        middle_name: this.middleName,
        last_name: this.lastName,
      },
    });
    $.export("$summary", response.email
      ? `Found ${response.email} (${response.email_confidence} confidence)`
      : `No email found${response.failure_reason
        ? `: ${response.failure_reason}`
        : ""}`);
    return response;
  },
};
