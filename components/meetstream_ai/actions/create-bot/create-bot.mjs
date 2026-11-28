import meetstreamAi from "../../meetstream_ai.app.mjs";

export default {
  key: "meetstream_ai-create-bot",
  name: "Create Bot",
  description: "Creates a new bot instance to join a meeting. [See the documentation](https://docs.meetstream.ai/api-reference/api-endpoints/bot-endpoints/create-bot)",
  version: "0.1.0",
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
      description: "The link to the meeting where the bot should join",
    },
    botName: {
      type: "string",
      label: "Bot Name",
      description: "The name of the bot",
      optional: true,
    },
    audioRequired: {
      type: "boolean",
      label: "Audio Required",
      description: "Whether audio is required",
      optional: true,
    },
    videoRequired: {
      type: "boolean",
      label: "Video Required",
      description: "Whether video is required",
      optional: true,
    },
    liveAudioRequired: {
      type: "string",
      label: "Live Audio Websocket URL",
      description: "Specify websocket_url for live audio streaming",
      optional: true,
    },
    liveTranscriptionRequired: {
      type: "string",
      label: "Live Transcription Webhook URL",
      description: "Specify webhook_url for live transcription",
      optional: true,
    },
    liveProvider: {
      type: "string",
      label: "Live Transcription Provider",
      description: "For a live transcription webhook. Deepgram streaming uses the provider key saved in your MeetStream account.",
      options: [
        "meetstream_streaming",
        "deepgram_streaming",
      ],
      optional: true,
    },
    deepgramApiKey: {
      type: "string",
      label: "Deepgram API Key",
      description: "Legacy setting. Save the Deepgram key in MeetStream under Integrations → Transcription. A previously configured value selects Deepgram streaming.",
      secret: true,
      optional: true,
    },
    callbackUrl: {
      type: "string",
      label: "Per-bot Callback URL",
      description: "Optional HTTPS endpoint for callbacks from this bot. Per-bot deliveries are unsigned.",
      optional: true,
      secret: true,
    },
    agentConfigId: {
      type: "string",
      label: "MIA Agent Config ID",
      description: "Attach an existing MIA agent configuration to this meeting",
      optional: true,
    },
    postCallProvider: {
      type: "string",
      label: "Post-call Transcription Provider",
      description: "Select meetstream to use the built-in provider, or a provider configured in your MeetStream account",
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
      description: "A unique stable key per logical bot creation. Reuse it when retrying that same creation.",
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
