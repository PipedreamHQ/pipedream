import formdRadar from "../../formd_radar.app.mjs";
import { parseFilingCsv } from "../../common/utils.mjs";

export default {
  key: "formd_radar-get-sample-csv",
  name: "Get Sample CSV",
  description: "Download and parse up to 25 free, unredacted sample Form D raises with executives, inferred domains and SEC filing links. Defaults to 10 rows. [See the documentation](https://formd.listingrail.com/docs)",
  version: "0.0.3",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    limit: {
      propDefinition: [
        formdRadar,
        "sampleLimit",
      ],
      label: "Sample Rows",
    },
  },
  async run({ $ }) {
    const text = await formdRadar.methods.getSampleCsv({
      $,
      limit: this.limit,
    });
    const filings = parseFilingCsv(text);
    $.export(
      "$summary",
      `Downloaded ${filings.length} sample operating-startup rows from the free CSV`,
    );
    return filings;
  },
};
