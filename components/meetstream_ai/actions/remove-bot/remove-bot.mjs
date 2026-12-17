import meetstreamAi from "../../meetstream_ai.app.mjs";

export default {
  key: "meetstream_ai-remove-bot",
  name: "Remove Bot",
  description: "Asks a bot to leave its meeting. Recordings and transcripts follow the account retention policy. [See the documentation](https://docs.meetstream.ai/api-reference/api-endpoints/bot-endpoints/remove-bot-post)",
  version: "0.0.3",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    meetstreamAi,
    botId: {
      propDefinition: [
        meetstreamAi,
        "botId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.meetstreamAi.removeBotInstance({
      $,
      botId: this.botId,
    });

    $.export("$summary", `Successfully removed bot with ID ${this.botId}`);
    return response;
  },
};
