import { TRANSCRIBE_FORMATS } from "../../common/constants.mjs";
import spork from "../../spork.app.mjs";

export default {
  key: "spork-transcribe-audio",
  name: "Transcribe Audio",
  description: "Transcribe an audio URL with zero-retention Whisper speech-to-text. [See the documentation](https://spork.run/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    spork,
    audioUrl: {
      type: "string",
      label: "Audio URL",
      description: "Public audio file URL (MP3, WAV, M4A, OGG, FLAC, WebM)",
    },
    language: {
      type: "string",
      label: "Language",
      description: "Optional ISO-639-1 language code (e.g. `en`)",
      optional: true,
    },
    responseFormat: {
      type: "string",
      label: "Response Format",
      description: "Transcript output format",
      options: TRANSCRIBE_FORMATS,
      optional: true,
    },
    store: {
      propDefinition: [
        spork,
        "store",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.spork.transcribeAudio({
      $,
      data: {
        audio_url: this.audioUrl,
        language: this.language,
        response_format: this.responseFormat,
        store: this.store,
      },
    });

    $.export("$summary", `Transcribed audio from ${this.audioUrl}`);
    return response;
  },
};
