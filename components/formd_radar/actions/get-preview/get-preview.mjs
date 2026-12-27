import formdRadar from "../../formd_radar.app.mjs";

export default {
  key: "formd_radar-get-preview",
  name: "Get Free Preview",
  description: "Get recent operating-startup Form D raises from the free keyless preview, filtered by industry, state, minimum amount sold and keyword. [See the documentation](https://formd.listingrail.com/docs)",
  version: "0.0.3",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    industry: {
      propDefinition: [
        formdRadar,
        "industry",
      ],
    },
    state: {
      propDefinition: [
        formdRadar,
        "state",
      ],
    },
    minAmount: {
      propDefinition: [
        formdRadar,
        "minAmount",
      ],
    },
    search: {
      propDefinition: [
        formdRadar,
        "search",
      ],
    },
    sort: {
      propDefinition: [
        formdRadar,
        "sort",
      ],
    },
    limit: {
      propDefinition: [
        formdRadar,
        "previewLimit",
      ],
      label: "Maximum Rows",
    },
  },
  async run({ $ }) {
    const response = await formdRadar.methods.getPreview({
      $,
      industry: this.industry,
      state: this.state,
      minAmount: this.minAmount,
      search: this.search,
      sort: this.sort,
      limit: this.limit,
    });
    const filings = response.filings || [];
    $.export(
      "$summary",
      `Returned ${filings.length} free preview operating-startup raises`,
    );
    return filings;
  },
};
