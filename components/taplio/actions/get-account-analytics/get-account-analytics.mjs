import taplio from "../../taplio.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "taplio-get-account-analytics",
  name: "Get Account Analytics",
  description: "Gets daily LinkedIn account analytics from Taplio (impressions, likes, comments, shares, followers, connections, profile views) for a date range. [See the documentation](https://api.taplio.com/#tag/Analytics/paths/~1v1~1analytics~1overview/get)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    taplio,
    from: {
      type: "string",
      label: "From",
      description: "First day of the period, such as `2026-11-01`. Only the date is used. Defaults to 30 days ago.",
      optional: true,
    },
    to: {
      type: "string",
      label: "To",
      description: "Last day of the period, such as `2026-11-30`. Only the date is used. Defaults to today.",
      optional: true,
    },
  },
  async run({ $ }) {
    const { data } = await this.taplio.getAnalyticsOverview({
      $,
      params: {
        from: utils.toDate(this.from, "From"),
        to: utils.toDate(this.to, "To"),
      },
    });
    $.export("$summary", `Successfully retrieved account analytics from ${data?.from} to ${data?.to}`);
    return data;
  },
};
