import signalradar from "../../signalradar.app.mjs";

export default {
  key: "signalradar-batch-buying-signals",
  name: "Batch Get B2B Buying Signals",
  description: "Compute 5-engine B2B buying signals, hiring velocity, pricing diffs, and outreach hooks for up to 5 company domains in parallel. [See the documentation](https://api.openagentgateway.shop/openapi/radar.openapi-3.0.3.json)",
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
      default: 14,
    },
    includePricingDiff: {
      propDefinition: [
        signalradar,
        "includePricingDiff",
      ],
    },
    includeSec: {
      propDefinition: [
        signalradar,
        "includeSec",
      ],
    },
    engines: {
      type: "string[]",
      label: "Engines",
      description: "Optional subset of enrichment engines to execute. Example: `[\"ats\", \"sec\"]`.",
      options: [
        "ats",
        "adpulse",
        "stackscope",
        "sitebrief",
        "sec",
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.signalradar.postBuyingSignals({
      $,
      data: {
        domains: this.domains,
        sinceDays: this.sinceDays,
        includePricingDiff: this.includePricingDiff,
        includeSec: this.includeSec,
        ...(this.engines?.length
          ? {
            engines: this.engines,
          }
          : {}),
      },
    });
    const count = response?.count ?? response?.items?.length ?? 0;
    $.export("$summary", `Computed buying signals for ${count} domain(s)`);
    return response;
  },
};
