import leadboxer from "../../leadboxer.app.mjs";
import { lookupOrNotFound } from "../../common/utils.mjs";

export default {
  key: "leadboxer-lookup-persona",
  name: "Find People by Persona",
  description: "Find the people at a company whose current job title matches a persona. Costs 10 credits per lookup that finds at least one person; no credits when no one is found. [See the documentation](https://developers.leadboxer.com/reference/lookuppersona)",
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
    domain: {
      propDefinition: [
        leadboxer,
        "companyDomain",
      ],
    },
    jobTitles: {
      type: "string[]",
      label: "Job Titles",
      description: "Job titles of the persona, e.g. `CEO` or `Head of Marketing`. People with these or closely related current titles match.",
    },
    yearsOfExperience: {
      type: "string[]",
      label: "Years of Experience",
      description: "Optional filter on years of experience, e.g. `[\"3_5\", \"6_10\"]`",
      optional: true,
      options: [
        {
          label: "0-1 years",
          value: "0_1",
        },
        {
          label: "1-2 years",
          value: "1_2",
        },
        {
          label: "3-5 years",
          value: "3_5",
        },
        {
          label: "6-10 years",
          value: "6_10",
        },
        {
          label: "10 or more years",
          value: "10",
        },
      ],
    },
    limit: {
      propDefinition: [
        leadboxer,
        "limit",
      ],
      description: "Maximum number of people to return (1-25), e.g. `10`",
      optional: true,
      default: 10,
      min: 1,
      max: 25,
    },
  },
  async run({ $ }) {
    const {
      found, data,
    } = await lookupOrNotFound(() => this.leadboxer.lookupPersona({
      $,
      data: {
        domain: this.domain,
        jobTitles: this.jobTitles,
        yearsOfExperience: this.yearsOfExperience,
        limit: this.limit,
      },
    }));
    $.export("$summary", found
      ? `Successfully found people at ${this.domain}`
      : `No matching people found at ${this.domain}`);
    return data;
  },
};
