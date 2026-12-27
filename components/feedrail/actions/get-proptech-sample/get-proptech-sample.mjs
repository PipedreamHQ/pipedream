import feedrail from "../../feedrail.app.mjs";

export default {
  key: "feedrail-get-proptech-sample",
  name: "Get PropTech Sample",
  description: "Retrieve live PropTech rental and sale listing rows from FeedRail, filtered by portal, country or city. Each request returns up to 50 rows with the same fields as FeedRail's managed PropTech feed. [See the documentation](https://getfeedrail.com/proptech)",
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
    proptechFilter: {
      propDefinition: [
        feedrail,
        "proptechFilter",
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
    const response = await this.feedrail.getProptechSample({
      $,
      filter: this.proptechFilter,
      limit: this.limit,
    });
    const rows = response.rows || [];
    const plural = rows.length === 1
      ? ""
      : "s";
    const fallbackNote = response.filter_fallback
      ? ` (filter "${this.proptechFilter}" matched no sample rows; unfiltered rows were excluded)`
      : "";
    $.export(
      "$summary",
      `Returned ${rows.length} PropTech sample listing${plural} from FeedRail${fallbackNote}`,
    );
    return response;
  },
};
