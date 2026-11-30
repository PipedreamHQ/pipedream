import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-get-conversation-analytics",
  name: "Get Conversation Analytics",
  description: "Retrieves conversation counts for a period of days. [See the documentation](https://docs.whatsable.app/api-reference/v1/analytics/get-conversation-analytics)",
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
      report: "conversations",
      params: {
        from: this.from,
        to: this.to,
        time_zone: this.timeZone || "UTC",
        number_id: this.numberId,
      },
    });
    $.export("$summary", `Retrieved conversation analytics from ${this.from} to ${this.to}`);
    return response;
  },
};
