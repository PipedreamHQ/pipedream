import { makeRequest } from "../../common/http.mjs";
import formdRadar from "../../formd_radar.app.mjs";
import { buildPreviewParams } from "../../common/utils.mjs";

export default {
  key: "formd_radar-get-preview",
  name: "Get Free Preview",
  description: "Get recent operating-startup Form D raises from the free keyless preview, filtered by industry, state, minimum amount sold and keyword. [See the documentation](https://formd.listingrail.com/docs)",
  version: "0.0.2",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    industry: formdRadar.propDefinitions.industry,
    state: formdRadar.propDefinitions.state,
    minAmount: formdRadar.propDefinitions.minAmount,
    search: formdRadar.propDefinitions.search,
    sort: formdRadar.propDefinitions.sort,
    limit: {
      ...formdRadar.propDefinitions.previewLimit,
      label: "Maximum Rows",
    },
  },
  async run({ $ }) {
    const response = await makeRequest($, "/api/preview", {
      params: buildPreviewParams({
        industry: this.industry,
        state: this.state,
        minAmount: this.minAmount,
        search: this.search,
        sort: this.sort,
        limit: this.limit,
      }),
    });
    const filings = response.filings || [];
    $.export(
      "$summary",
      `Returned ${filings.length} free preview operating-startup raises`,
    );
    return filings;
  },
};
