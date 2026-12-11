import app from "../../transcriptfetch.app.mjs";
import { MODE_OPTIONS } from "../../common/constants.mjs";

export default {
  key: "transcriptfetch-get-transcript",
  name: "Get Transcript",
  description: "Returns the transcript of a YouTube, TikTok or Instagram video, or of a direct media file URL, as text and timed segments. A video without captions is transcribed from its audio, which can take a while; the action waits up to 90 seconds and otherwise returns the job to read with **Get Job Status**. [See the documentation](https://transcriptfetch.com/docs/youtube/transcript)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    app,
    video: {
      propDefinition: [
        app,
        "video",
      ],
    },
    language: {
      type: "string",
      label: "Language",
      description: "YouTube only. `original` returns the language spoken in the video, or use a language code such as `es` or `pt-BR` for the video's own caption track in that language. Leave empty for the default track, e.g. `original`. Captions are never machine-translated, so a language the video has no track in returns an error that lists the available tracks.",
      optional: true,
    },
    mode: {
      type: "string",
      label: "Mode",
      description: "Where the text may come from, e.g. `captions`. **Auto** (the default) reads the captions and falls back to AI transcription of the audio when there are none; that transcription is charged at 1 credit per started 5 minutes of audio. **Captions only** never charges for audio. **AI transcription** skips captions.",
      options: MODE_OPTIONS,
      optional: true,
    },
    timestamps: {
      type: "boolean",
      label: "Timestamps",
      description: "Whether to return the timed `segments` as well as the joined `text`. Defaults to true, e.g. `false`. When false the transcript comes back as `text` without the timed `segments`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.app.getTranscript({
      $,
      video: this.video,
      language: this.language,
      mode: this.mode,
      timestamps: this.timestamps,
    });
    if (response?.status === "processing") {
      $.export("$summary", `The transcript is still being made (job ${response.job_id}). Read it with Get Job Status`);
    } else if (response?.status === "failed") {
      const reason = response.error?.code || response.error?.message;
      $.export("$summary", `The transcription job ${response.job_id} failed${reason
        ? `: ${reason}`
        : ""}`);
    } else {
      $.export("$summary", `Successfully fetched the transcript for ${this.video}`);
    }
    return response;
  },
};
