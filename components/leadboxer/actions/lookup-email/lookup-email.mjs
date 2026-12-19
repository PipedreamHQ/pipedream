import leadboxer from "../../leadboxer.app.mjs";
import { lookupOrNotFound } from "../../common/utils.mjs";

export default {
  key: "leadboxer-lookup-email",
  name: "Lookup Work Email",
  description: "Return the professional profile behind a work email: name, headline, LinkedIn, seniority, job function, location and work history. Costs 50 credits per profile found; no credits when no one is found. [See the documentation](https://developers.leadboxer.com/reference/lookupemail)",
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
    email: {
      type: "string",
      label: "Email",
      description: "The work email address to look up, e.g. `jane@example.com`",
    },
    firstName: {
      propDefinition: [
        leadboxer,
        "firstName",
      ],
      description: "Optional first name of the person, improves matching, e.g. `Jane`",
      optional: true,
    },
    lastName: {
      propDefinition: [
        leadboxer,
        "lastName",
      ],
      description: "Optional last name of the person, improves matching, e.g. `Doe`",
      optional: true,
    },
    companyName: {
      type: "string",
      label: "Company Name",
      description: "Optional company name, improves matching, e.g. `Example Inc`",
      optional: true,
    },
    companyDomain: {
      propDefinition: [
        leadboxer,
        "companyDomain",
      ],
      description: "Optional company domain, improves matching, e.g. `example.com`",
      optional: true,
    },
  },
  async run({ $ }) {
    const {
      found, data,
    } = await lookupOrNotFound(() => this.leadboxer.lookupEmail({
      $,
      data: {
        email: this.email,
        firstName: this.firstName,
        lastName: this.lastName,
        companyName: this.companyName,
        companyDomain: this.companyDomain,
      },
    }));
    $.export("$summary", found
      ? `Successfully looked up ${this.email}`
      : `No profile found for ${this.email}`);
    return data;
  },
};
