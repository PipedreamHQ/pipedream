import meetstreamAi from "../../meetstream_ai.app.mjs";

export default {
  key: "meetstream_ai-get-bot-status",
  name: "Get Bot Status",
  description: "Retrieves the current status of a specific bot. [See the documentation](https://docs.meetstream.ai/api-reference/api-endpoints/bot-endpoints/get-bot-status)",
  version: "0.0.3",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
    const response = await this.meetstreamAi.getBotStatus({
      $,
      botId: this.botId,
    });
    $.export("$summary", `Successfully retrieved status for Bot ID ${this.botId}`);
    return response;
  },
};
