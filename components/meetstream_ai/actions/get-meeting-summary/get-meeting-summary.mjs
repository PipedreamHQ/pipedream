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
      description: "Use the `transcript_id` from **Create Bot** or the request that started re-transcription, for example `00000000-0000-4000-8000-000000000004`. Optional when the bot has exactly one post-call run.",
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
    const { transcriptions } = await this.meetstreamAi.getTranscriptions({
      $,
      botId: this.botId,
    });
    if (!Array.isArray(transcriptions)) throw new Error("MeetStream returned an invalid transcription list.");
    // Captions and live streams never produce a post-call transcript-ready event.
    const runs = transcriptions.filter((run) =>
      run.provider !== "meeting_captions" && !run.provider?.endsWith("_streaming"));
    if (!this.transcriptId && runs.length > 1) {
      throw new Error("This bot has multiple post-call runs. Enter the Transcript ID returned by the request that started the intended run.");
    }
    const run = this.transcriptId
      ? runs.find((item) => item.transcript_id === this.transcriptId)
      : runs[0];
    if (!run?.transcript_id) {
      throw new Error("No matching post-call transcript is listed for this bot. Verify the Bot ID and Transcript ID in MeetStream.");
    }
    if (run.status === "Skipped") throw new Error("MeetStream skipped transcription because no audio was recorded. A recap is unavailable for this run.");
    const {
      status, data,
    } = await this.meetstreamAi.getTranscript({
      $,
      botId: this.botId,
      transcriptId: run.transcript_id,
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
      transcript_id: run.transcript_id,
      ...result,
    };
  },
};
