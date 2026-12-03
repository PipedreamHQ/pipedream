import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-get-message-analytics",
  name: "Get Message Analytics",
  description: "Retrieves message counts, delivery and read rates, and failures for a period of days. [See the documentation](https://docs.whatsable.app/api-reference/v1/analytics/get-message-analytics)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    whatsable,
    from: {
      propDefinition: [
        whatsable,
        "analyticsFrom",
      ],
    },
    to: {
      propDefinition: [
        whatsable,
        "analyticsTo",
      ],
    },
    timeZone: {
      propDefinition: [
        whatsable,
        "timeZone",
      ],
    },
    numberId: {
      propDefinition: [
        whatsable,
        "numberId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.whatsable.getAnalytics({
      $,
      report: "messages",
      params: {
        from: this.from,
        to: this.to,
        time_zone: this.timeZone || "UTC",
        number_id: this.numberId,
      },
    });
    $.export("$summary", `Retrieved message analytics from ${this.from} to ${this.to}`);
    return response;
  },
};
