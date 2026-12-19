import feedrail from "../../feedrail.app.mjs";

export default {
  key: "feedrail-get-metrics",
  name: "Get Metrics",
  description: "Get FeedRail's live coverage metrics: PropTech listing count and portals, FMCSA carrier count, active DACH feeds, uptime SLA and the last update time. [See the documentation](https://getfeedrail.com/api/metrics)",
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
  },
  async run({ $ }) {
    const metrics = await this.feedrail.getMetrics({
      $,
    });
    $.export(
      "$summary",
      `FeedRail tracks ${metrics.proptech_listings} PropTech listings, ${metrics.freight_carriers} FMCSA carriers and ${metrics.dach_feeds_active} active DACH feeds`,
    );
    return metrics;
  },
};
