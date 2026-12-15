import siteAiExample from "../../site_ai_example.app.mjs";

export default {
  key: "site_ai_example-send-webhook-event",
  name: "Send Webhook Event",
  description: "Send a JSON event to the Example Tool public webhook endpoint. [See the documentation](https://example.com/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    siteAiExample,
    webhookUrl: {
      propDefinition: [
        siteAiExample,
        "webhookUrl",
      ],
    },
    eventType: {
      type: "string",
      label: "Event Type",
      description: "The event type to send, e.g. `ping`",
      default: "ping",
    },
    message: {
      type: "string",
      label: "Message",
      description: "An optional short message to include in the event payload",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.siteAiExample.sendWebhook({
      $,
      url: this.webhookUrl,
      data: {
        event: this.eventType,
        message: this.message,
        source: "pipedream",
        timestamp: new Date().toISOString(),
      },
    });
    $.export("$summary", `Sent ${this.eventType} event to ${this.webhookUrl}`);
    return response;
  },
};
