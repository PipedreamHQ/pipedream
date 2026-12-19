import listingrail from "../../listingrail.app.mjs";

export default {
  key: "listingrail-get-feed-sample",
  name: "Get Feed Sample",
  description: "Download a free 25-row normalized sample for one of 12 portals from Listingrail Managed Data Feeds without using credits. Use **List Sources** and **Search Listings** when you need live rows beyond the sample. [See the documentation](https://listingrail.com/feeds.md)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    listingrail,
    sampleSource: {
      propDefinition: [
        listingrail,
        "sampleSource",
      ],
    },
    maxRows: {
      type: "integer",
      label: "Maximum Rows",
      description: "Maximum sample rows to return, e.g. `10`. Defaults to `25` and each sample has 25 rows.",
      optional: true,
      min: 1,
      max: 25,
      default: 25,
    },
  },
  async run({ $ }) {
    const sample = await this.listingrail.getFeedSample({
      $,
      source: this.sampleSource,
    });
    const rows = (sample.rows || []).slice(0, this.maxRows);
    $.export("$summary", `Fetched ${rows.length} sample row${rows.length === 1
      ? ""
      : "s"} for ${sample.portal || sample.source} captured ${sample.capturedAt}`);
    return {
      ...sample,
      rows,
    };
  },
};
