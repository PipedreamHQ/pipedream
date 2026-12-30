import signalradar from "../../signalradar.app.mjs";

export default {
  key: "signalradar-get-buying-signals",
  name: "Get B2B Buying Signals",
  description: "Compute 5-engine B2B buying signals, 35-day ATS hiring velocity, pricing diffs, signalScore (0-100), and outreachHook for a domain. [See the documentation](https://api.openagentgateway.shop/openapi/radar.openapi-3.0.3.json)",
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
  },
  async run({ $ }) {
    const response = await this.signalradar.getBuyingSignals({
      $,
      params: {
        domain: this.domain,
        sinceDays: this.sinceDays,
        includePricingDiff: this.includePricingDiff,
        includeSec: this.includeSec,
      },
    });
    $.export("$summary", `Retrieved buying signals for ${this.domain}`);
    return response;
  },
};
