import feedrail from "../../feedrail.app.mjs";

export default {
  key: "feedrail-get-dach-sample",
  name: "Get DACH Feed Sample",
  description: "Retrieve live DACH price monitoring, auto dealer inventory or real estate rows from FeedRail, filtered by feed type or portal. Each request returns up to 50 rows with price, stock and capture fields. [See the documentation](https://getfeedrail.com/dach)",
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
    dachFeedType: {
      propDefinition: [
        feedrail,
        "dachFeedType",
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
    const response = await this.feedrail.getDachSample({
      $,
      feedType: this.dachFeedType,
      limit: this.limit,
    });
    const rows = response.rows || [];
    const plural = rows.length === 1
      ? ""
      : "s";
    const fallbackNote = response.filter_fallback
      ? ` (filter "${this.dachFeedType}" matched no sample rows; unfiltered rows were excluded)`
      : "";
    $.export(
      "$summary",
      `Returned ${rows.length} DACH sample row${plural} from FeedRail${fallbackNote}`,
    );
    return response;
  },
};
