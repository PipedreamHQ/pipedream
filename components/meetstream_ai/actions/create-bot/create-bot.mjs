import meetstreamAi from "../../meetstream_ai.app.mjs";

export default {
  key: "meetstream_ai-create-bot",
  name: "Create Bot",
  description: "Creates a new bot instance to join a meeting. [See the documentation](https://docs.meetstream.ai/api-reference/api-endpoints/bot-endpoints/create-bot)",
  version: "1.0.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    meetstreamAi,
    meetingLink: {
      type: "string",
      label: "Meeting Link",
      description: "Meeting URL to join, for example `https://meet.google.com/abc-defg-hij`",
    },
    botName: {
      type: "string",
      label: "Bot Name",
      description: "Display name to use in the meeting, for example `Meeting Assistant`",
      optional: true,
    },
    audioRequired: {
      type: "boolean",
      label: "Audio Required",
      description: "Whether to record audio, for example `true`",
      optional: true,
    },
    videoRequired: {
      type: "boolean",
      label: "Video Required",
      description: "Whether to record video, for example `false`",
      optional: true,
    },
    liveAudioRequired: {
      type: "string",
      label: "Live Audio Websocket URL",
      description: "WebSocket endpoint for live audio, for example `wss://example.com/audio`",
      optional: true,
    },
    liveTranscriptionRequired: {
      type: "string",
      label: "Live Transcription Webhook URL",
      description: "Webhook for live transcription, for example `https://example.com/live-transcript`",
      optional: true,
    },
    liveProvider: {
      type: "string",
      label: "Live Transcription Provider",
      description: "Applies when **Live Transcription Webhook URL** is set. For example, `deepgram_streaming` uses the Deepgram key saved in MeetStream.",
      options: [
        "meetstream_streaming",
        "deepgram_streaming",
      ],
      optional: true,
    },
    deepgramApiKey: {
      type: "string",
      label: "Deepgram API Key",
      description: "Legacy configurations only, for example `illustrative-deepgram-key`. Before upgrading to v1, save your key under MeetStream Integrations → Transcription. An existing value selects Deepgram streaming.",
      secret: true,
      optional: true,
    },
    callbackUrl: {
      type: "string",
      label: "Per-bot Callback URL",
      description: "Unsigned callbacks for this bot go to an HTTPS URL, for example `https://example.com/hooks/<random-token>`.",
      optional: true,
      secret: true,
    },
    agentConfigId: {
      type: "string",
      label: "MIA Agent Config ID",
      description: "Attach the `agent_config_id` returned by **Create MIA Agent**, for example `00000000-0000-4000-8000-000000000001`.",
      optional: true,
    },
    postCallProvider: {
      type: "string",
      label: "Post-call Transcription Provider",
      description: "Choose a post-call provider, for example `meetstream` for built-in transcription.",
      options: [
        "meetstream",
        "deepgram",
        "assemblyai",
        "sarvam",
        "jigsawstack",
        "smallest",
      ],
      optional: true,
    },
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "Choose a unique key for each bot creation, for example `00000000-0000-4000-8000-000000000002`. Reuse it for retries of that creation.",
      optional: true,
    },
  },
  async run({ $ }) {
    const providers = {};
    if (this.postCallProvider) providers[this.postCallProvider] = {};
    if (this.liveTranscriptionRequired) {
      if (this.liveProvider === "deepgram_streaming" || (!this.liveProvider && this.deepgramApiKey)) {
        providers.deepgram_streaming = {
          model: "nova-3",
        };
      } else {
        providers.meetstream_streaming = {};
      }
    }
    const response = await this.meetstreamAi.createBotInstance({
      $,
      headers: {
        "Idempotency-Key": this.idempotencyKey,
      },
      data: {
        meeting_link: this.meetingLink,
        bot_name: this.botName,
        audio_required: this.audioRequired,
        video_required: this.videoRequired,
        callback_url: this.callbackUrl,
        agent_config_id: this.agentConfigId,
        live_audio_required: this.liveAudioRequired && {
          websocket_url: this.liveAudioRequired,
        },
        live_transcription_required: this.liveTranscriptionRequired && {
          webhook_url: this.liveTranscriptionRequired,
        },
        recording_config: Object.keys(providers).length
          ? {
            transcript: {
              provider: providers,
            },
          }
          : undefined,
      },
    });
    $.export("$summary", `Bot ${response.bot_id} is ${response.status || "configured"}`);
    return response;
  },
};
