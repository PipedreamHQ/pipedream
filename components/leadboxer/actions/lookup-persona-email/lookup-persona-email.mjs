import { ConfigurationError } from "@pipedream/platform";
import leadboxer from "../../leadboxer.app.mjs";
import { lookupOrNotFound } from "../../common/utils.mjs";

export default {
  key: "leadboxer-lookup-persona-email",
  name: "Find Work Email for Person",
  description: "Find a person's work email from a LinkedIn profile URL, or from first name, last name and company domain. Use it on people returned by **Find People by Persona**. Costs 25 credits per email found; no credits when none is found. [See the documentation](https://developers.leadboxer.com/reference/lookuppersonaemail)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    leadboxer,
    linkedinUrl: {
      type: "string",
      label: "LinkedIn URL",
      description: "LinkedIn profile URL of the person, e.g. `https://www.linkedin.com/in/janedoe`. Use this, or first name, last name and company domain.",
      optional: true,
    },
    firstName: {
      propDefinition: [
        leadboxer,
        "firstName",
      ],
      description: "First name of the person (with last name and company domain), e.g. `Jane`",
      optional: true,
    },
    lastName: {
      propDefinition: [
        leadboxer,
        "lastName",
      ],
      description: "Last name of the person (with first name and company domain), e.g. `Doe`",
      optional: true,
    },
    domain: {
      propDefinition: [
        leadboxer,
        "companyDomain",
      ],
      description: "Domain of the company the person works for (with first name and last name), e.g. `example.com`",
      optional: true,
    },
  },
  async run({ $ }) {
    if (!this.linkedinUrl && !(this.firstName && this.lastName && this.domain)) {
      throw new ConfigurationError("Provide a LinkedIn URL, or first name, last name and company domain.");
    }
    const {
      found, data,
    } = await lookupOrNotFound(() => this.leadboxer.lookupPersonaEmail({
      $,
      data: {
        linkedinUrl: this.linkedinUrl,
        firstName: this.firstName,
        lastName: this.lastName,
        domain: this.domain,
      },
    }));
    $.export("$summary", found
      ? "Successfully found a work email"
      : "No work email found");
    return data;
  },
};
