import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-send-message",
  name: "Send Message",
  description: "Sends a WhatsApp text message through Whatsable. A text message reaches the recipient only within 24 hours of their last message to that number. Returns the created message, including its `id` and `status`. [See the documentation](https://docs.whatsable.app/api-reference/v1/messages/send-message)",
  version: "1.0.0",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    whatsable,
    to: {
      propDefinition: [
        whatsable,
        "to",
      ],
    },
    from: {
      propDefinition: [
        whatsable,
        "from",
      ],
    },
    text: {
      propDefinition: [
        whatsable,
        "text",
      ],
    },
    previewUrl: {
      propDefinition: [
        whatsable,
        "previewUrl",
      ],
    },
    pauseAi: {
      type: "boolean",
      label: "Pause AI",
      description: "Stop the AI agent from answering this conversation once the message is sent, as when a team member replies, e.g. `true`.",
      optional: true,
      default: false,
    },
  },
  async run({ $ }) {
    const response = await this.whatsable.sendMessage({
      $,
      data: {
        to: this.to,
        from: this.from,
        type: "text",
        text: {
          body: this.text,
          preview_url: this.previewUrl ?? false,
        },
        pause_ai: this.pauseAi ?? false,
      },
    });
    if (response.status === "failed") {
      const reason = response.error?.message || JSON.stringify(response.error);
      throw new Error(`Whatsable could not send message ${response.id} to ${this.to}: ${reason}`);
    }
    $.export("$summary", `Sent message ${response.id} to ${this.to}`);
    return response;
  },
};
