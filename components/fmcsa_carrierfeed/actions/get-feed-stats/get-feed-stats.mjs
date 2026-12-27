import fmcsaCarrierfeed from "../../fmcsa_carrierfeed.app.mjs";

export default {
  key: "fmcsa_carrierfeed-get-feed-stats",
  name: "Get Feed Stats",
  description: "Retrieve live FMCSA CarrierFeed coverage statistics: total newly authorized carriers, recent 24-hour and 7-day counts, states covered, latest authority date, fleet tier breakdown, state counts and current plan prices. [See the documentation](https://fmcsa.listingrail.com/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    fmcsaCarrierfeed,
  },
  async run({ $ }) {
    const stats = await this.fmcsaCarrierfeed.getStats({
      $,
    });
    $.export(
      "$summary",
      `FMCSA CarrierFeed tracks ${stats.carriers} newly authorized carriers across ${stats.states_covered} states, latest add date ${stats.latest_add_date}`,
    );
    return stats;
  },
};
