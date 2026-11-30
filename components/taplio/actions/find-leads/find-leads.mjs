import taplio from "../../taplio.app.mjs";
import utils from "../../common/utils.mjs";
import constants from "../../common/constants.mjs";

export default {
  key: "taplio-find-leads",
  name: "Find Leads",
  description: "Searches the Taplio lead database for LinkedIn profiles that match the filters. Requires the Pro plan. Each lead returned counts toward a daily allowance of 1,000 leads (100 on the free trial). [See the documentation](https://api.taplio.com/#tag/Leads/paths/~1v1~1leads/get)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    taplio,
    q: {
      type: "string",
      label: "Keywords",
      description: "Up to 5 keywords separated by commas, matched in the name, headline, current company and skills. A lead matches if any keyword matches.",
      optional: true,
    },
    jobTitles: {
      type: "string[]",
      label: "Job Titles",
      description: "Current job titles, such as `Head of Growth`. Every word of a title must be in the lead's current job title.",
      optional: true,
    },
    jobLevels: {
      type: "string[]",
      label: "Seniority",
      description: "Seniority levels to include",
      optional: true,
      options: constants.JOB_LEVELS,
    },
    departments: {
      type: "string[]",
      label: "Departments",
      description: "Departments to include",
      optional: true,
      options: constants.DEPARTMENTS,
    },
    industries: {
      type: "string[]",
      label: "Company Industries",
      description: "Company industries to include",
      optional: true,
      options: constants.INDUSTRIES,
    },
    countries: {
      type: "string[]",
      label: "Countries",
      description: "English country names, such as `France` or `United States`",
      optional: true,
    },
    companyNames: {
      type: "string[]",
      label: "Company Names",
      description: "The whole current company name as shown on LinkedIn, such as `Acme`",
      optional: true,
    },
    companySizeMin: {
      type: "integer",
      label: "Minimum Company Size",
      description: "Minimum number of employees",
      optional: true,
      min: 0,
    },
    companySizeMax: {
      type: "integer",
      label: "Maximum Company Size",
      description: "Maximum number of employees",
      optional: true,
      min: 0,
    },
    followersMin: {
      type: "integer",
      label: "Minimum Followers",
      description: "Minimum number of LinkedIn followers",
      optional: true,
      min: 0,
    },
    followersMax: {
      type: "integer",
      label: "Maximum Followers",
      description: "Maximum number of LinkedIn followers",
      optional: true,
      min: 0,
    },
    limit: {
      propDefinition: [
        taplio,
        "limit",
      ],
      max: 100,
      description: "The maximum number of leads to return, from 1 to 100. Each lead returned counts toward the daily allowance.",
    },
  },
  async run({ $ }) {
    const { data = [] } = await this.taplio.searchLeads({
      $,
      params: {
        q: this.q,
        job_title: utils.parseList(this.jobTitles),
        job_level: utils.parseList(this.jobLevels),
        department: utils.parseList(this.departments),
        industry: utils.parseList(this.industries),
        country: utils.parseList(this.countries),
        company_name: utils.parseList(this.companyNames),
        company_size_min: this.companySizeMin,
        company_size_max: this.companySizeMax,
        followers_min: this.followersMin,
        followers_max: this.followersMax,
        limit: this.limit,
      },
    });
    $.export("$summary", `Found ${data.length} lead${data.length === 1
      ? ""
      : "s"}`);
    return data;
  },
};
