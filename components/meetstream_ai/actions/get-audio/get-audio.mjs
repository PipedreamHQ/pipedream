import meetstreamAi from "../../meetstream_ai.app.mjs";

export default {
  key: "meetstream_ai-get-audio",
  name: "Get Recorded Audio",
  description: "Retrieves the recorded audio file for a specific bot, if available. [See the documentation](https://docs.meetstream.ai/api-reference/api-endpoints/bot-endpoints/get-bot-audio)",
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
    const {
      data, status,
    } = await this.meetstreamAi.getRecordedAudio({
      $,
      botId: this.botId,
      returnFullResponse: true,
    });
    let summary = `Retrieved Audio for bot ${this.botId}`;
    if (status === 202) summary = "Audio is still processing";
    if (data?.audio_status === "no_audio") summary = "No audio was recorded for this bot";
    $.export("$summary", summary);
    return data;
  },
};
