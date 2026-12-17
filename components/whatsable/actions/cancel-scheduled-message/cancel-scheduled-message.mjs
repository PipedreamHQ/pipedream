import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-cancel-scheduled-message",
  name: "Cancel Scheduled Message",
  description: "Cancels a scheduled message that has not been sent yet. Returns the scheduled message with its new `status`. [See the documentation](https://docs.whatsable.app/api-reference/v1/scheduled-messages/cancel-scheduled-message)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    whatsable,
    scheduledMessageId: {
      type: "string",
      label: "Scheduled Message ID",
      description: "The ID of the scheduled message to cancel, as returned by **Create Scheduled Text Message**, e.g. `cm2v8b1a00001qz8h3j4k5l6m`.",
    },
  },
  async run({ $ }) {
    const response = await this.whatsable.cancelScheduledMessage({
      $,
      scheduledMessageId: this.scheduledMessageId,
    });
    $.export("$summary", `Cancelled scheduled message ${this.scheduledMessageId}`);
    return response;
  },
};
