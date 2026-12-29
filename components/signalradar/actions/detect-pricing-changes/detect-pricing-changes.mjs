import signalradar from "../../signalradar.app.mjs";

export default {
  key: "signalradar-detect-pricing-changes",
  name: "Detect SaaS Pricing Changes",
  description: "Compare live SaaS `/pricing` pages against canonical daily baselines to detect added, removed, or repriced plans for up to 5 domains. [See the documentation](https://api.openagentgateway.shop/openapi/radar.openapi-3.0.3.json)",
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
    domains: {
      propDefinition: [
        signalradar,
        "domains",
      ],
    },
    sinceDays: {
      propDefinition: [
        signalradar,
        "sinceDays",
      ],
      default: 30,
    },
  },
  async run({ $ }) {
    const response = await this.signalradar.detectPricingChanges({
      $,
      data: {
        domains: this.domains,
        sinceDays: this.sinceDays,
      },
    });
    const count = response?.count ?? response?.items?.length ?? 0;
    $.export("$summary", `Checked pricing changes for ${count} domain(s)`);
    return response;
  },
};
