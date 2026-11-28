import {
  summarize, transcriptSkipped,
} from "../../common/summary.mjs";
import meetstreamAi from "../../meetstream_ai.app.mjs";

export default {
  key: "meetstream_ai-get-meeting-summary",
  name: "Get Meeting Summary",
  description: "Fetches a formatted transcript and creates an extractive summary in Pipedream. [See the documentation](https://docs.meetstream.ai/guides/transcription-recordings/post-call-transcription)",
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
    transcriptId: {
      propDefinition: [
        meetstreamAi,
        "transcriptId",
      ],
    },
    limit: {
      type: "integer",
      label: "Maximum Highlights",
      description: "Number of speaker-attributed excerpts from 1 to 20, for example `5`",
      default: 5,
      min: 1,
      max: 20,
    },
  },
  async run({ $ }) {
    const {
      status, data,
    } = await this.meetstreamAi.getTranscript({
      $,
      botId: this.botId,
      transcriptId: this.transcriptId,
      returnFullResponse: true,
    });
    if (status === 202 && transcriptSkipped(data)) {
      throw new Error("MeetStream skipped transcription because no audio was recorded. A recap is unavailable for this run.");
    }
    if (status === 202) throw new Error("Transcript is still processing (HTTP 202). Retry after transcription.processed.");
    const result = summarize(data, this.limit);
    $.export("$summary", `Selected ${result.highlights.length} transcript highlights`);
    return {
      bot_id: this.botId,
      transcript_id: this.transcriptId || null,
      ...result,
    };
  },
};
