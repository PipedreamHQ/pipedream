import { transcriptSkipped } from "../../common/summary.mjs";
import meetstreamAi from "../../meetstream_ai.app.mjs";

export default {
  key: "meetstream_ai-get-transcription",
  name: "Get Transcription",
  description: "Retrieves the transcript file for a specific bot, if available. [See the documentation](https://docs.meetstream.ai/api-reference/api-endpoints/transcription/get-transcript-by-bot-id)",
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
    transcriptId: {
      propDefinition: [
        meetstreamAi,
        "transcriptId",
      ],
    },
  },
  async run({ $ }) {
    const {
      data, status,
    } = await this.meetstreamAi.getTranscript({
      $,
      botId: this.botId,
      transcriptId: this.transcriptId,
      returnFullResponse: true,
    });
    let summary = `Retrieved Transcript for bot ${this.botId}`;
    if (status === 202) {
      summary = transcriptSkipped(data)
        ? "MeetStream skipped transcription because no audio was recorded"
        : "Transcript is still processing";
    }
    $.export("$summary", summary);
    return data;
  },
};
