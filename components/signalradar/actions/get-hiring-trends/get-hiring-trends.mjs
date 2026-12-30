import signalradar from "../../signalradar.app.mjs";

export default {
  key: "signalradar-get-hiring-trends",
  name: "Get ATS Hiring Velocity Trends",
  description: "Query disk-sharded daily ATS hiring velocity series across Workday, Greenhouse, Ashby, and Lever boards. [See the documentation](https://api.openagentgateway.shop/openapi/radar.openapi-3.0.3.json)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    signalradar,
    domain: {
      propDefinition: [
        signalradar,
        "domain",
      ],
      optional: true,
    },
    company: {
      type: "string",
      label: "Company Name or Slug",
      description: "Optional company name or ATS board slug to filter trends. Example: `stripe`.",
      optional: true,
    },
    ats: {
      propDefinition: [
        signalradar,
        "ats",
      ],
    },
    sinceDays: {
      propDefinition: [
        signalradar,
        "sinceDays",
      ],
      description: "Lookback window in UTC days, from 1 to 35. Example: `30`.",
      max: 35,
      default: 30,
    },
    minDeltaJobs: {
      propDefinition: [
        signalradar,
        "minDeltaJobs",
      ],
    },
    limit: {
      propDefinition: [
        signalradar,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.signalradar.getHiringTrends({
      $,
      params: {
        ...(this.domain
          ? {
            domain: this.domain,
          }
          : {}),
        ...(this.company
          ? {
            company: this.company,
          }
          : {}),
        ...(this.ats
          ? {
            ats: this.ats,
          }
          : {}),
        sinceDays: this.sinceDays,
        ...(this.minDeltaJobs !== undefined
          ? {
            minDeltaJobs: this.minDeltaJobs,
          }
          : {}),
        limit: this.limit,
      },
    });
    const count = response?.count ?? response?.items?.length ?? 0;
    $.export("$summary", `Retrieved ${count} ATS hiring trend record(s)`);
    return response;
  },
};
