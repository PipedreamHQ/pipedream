import meetstreamAi from "../../meetstream_ai.app.mjs";

export default {
  key: "meetstream_ai-get-participants",
  name: "Get Meeting Participants",
  description: "Retrieves the participant list for a meeting bot. [See the documentation](https://docs.meetstream.ai/api-reference/api-endpoints/bot-endpoints/fetch-participants)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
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
    const {
      data, status,
    } = await this.meetstreamAi.getParticipants({
      $,
      botId: this.botId,
      returnFullResponse: true,
    });
    if (status === 202) throw new Error("Participant data is still processing (HTTP 202). Retry after the meeting.");
    $.export("$summary", `Retrieved participants for bot ${this.botId}`);
    return data;
  },
};
