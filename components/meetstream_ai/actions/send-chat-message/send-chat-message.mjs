import meetstreamAi from "../../meetstream_ai.app.mjs";

export default {
  key: "meetstream_ai-send-chat-message",
  name: "Send In-Meeting Chat Message",
  description: "Sends a chat message as a bot in an active meeting. [See the documentation](https://docs.meetstream.ai/api-reference/api-endpoints/bot-endpoints/send-message)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    meetstreamAi,
    botId: {
      propDefinition: [
        meetstreamAi,
        "botId",
      ],
    },
    message: {
      type: "string",
      label: "Message",
      description: "Meeting chat text, 1 to 2000 characters after trimming, for example `The notes are ready.`",
    },
  },
  async run({ $ }) {
    const message = this.message?.trim();
    if (!message || [
      ...message,
    ].length > 2000) throw new Error("Enter a message between 1 and 2000 characters.");
    const response = await this.meetstreamAi.sendMessage({
      $,
      botId: this.botId,
      data: {
        message,
      },
    });
    $.export("$summary", `Submitted chat message for bot ${this.botId}`);
    return response;
  },
};
