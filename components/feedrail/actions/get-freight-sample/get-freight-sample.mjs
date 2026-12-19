import feedrail from "../../feedrail.app.mjs";

export default {
  key: "feedrail-get-freight-sample",
  name: "Get Freight Sample",
  description: "Retrieve live US FMCSA motor carrier rows from FeedRail, filtered by state and segment. Returns USDOT number, legal name, location, fleet size, cargo and authority date for up to 50 rows. [See the documentation](https://getfeedrail.com/freight)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    feedrail,
    freightState: {
      propDefinition: [
        feedrail,
        "freightState",
      ],
    },
    freightSegment: {
      propDefinition: [
        feedrail,
        "freightSegment",
      ],
    },
    limit: {
      propDefinition: [
        feedrail,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.feedrail.getFreightSample({
      $,
      state: this.freightState,
      segment: this.freightSegment,
      limit: this.limit,
    });
    const rows = response.rows || [];
    const plural = rows.length === 1
      ? ""
      : "s";
    const fallbackNote = response.filter_fallback
      ? " (filter matched no sample rows; unfiltered rows were excluded)"
      : "";
    $.export(
      "$summary",
      `Returned ${rows.length} FMCSA carrier sample row${plural} from FeedRail${fallbackNote}`,
    );
    return response;
  },
};
