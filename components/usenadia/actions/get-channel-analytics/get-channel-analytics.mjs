import usenadia from "../../usenadia.app.mjs";

export default {
  key: "usenadia-get-channel-analytics",
  name: "Get Channel Analytics",
  description: "Get the account metrics of a channel (followers, reach, views...), read live from the platform. [See the documentation](https://usenadia.com/docs/public-api/analytics/overview#live-account-metrics)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    usenadia,
    workspaceId: {
      propDefinition: [
        usenadia,
        "workspaceId",
      ],
    },
    channelId: {
      propDefinition: [
        usenadia,
        "channelId",
        (c) => ({
          workspaceId: c.workspaceId,
        }),
      ],
    },
    days: {
      propDefinition: [
        usenadia,
        "days",
      ],
    },
  },
  async run({ $ }) {
    const metrics = await this.usenadia.getChannelAnalytics({
      $,
      channelId: this.channelId,
      params: {
        date: this.days ?? 30,
      },
    });
    const count = Array.isArray(metrics)
      ? metrics.length
      : 0;
    $.export("$summary", `Successfully retrieved ${count} metric${count === 1
      ? ""
      : "s"}`);
    return metrics;
  },
};
