import { axios } from "@pipedream/platform";

const STATUS_HINTS = {
  400: "Check the request fields and the model or provider configured in MeetStream.",
  401: "Reconnect the MeetStream account with a valid API key.",
  403: "Confirm that the bot or agent belongs to the connected account.",
  404: "Check the resource ID. Participant and recording files may appear after the meeting ends.",
  409: "Check the bot state and ensure transcription was enabled for transcript requests.",
  422: "Check the transcription run and provider configuration before starting a new run.",
  429: "The API rate limit was reached.",
  503: "The service or bot command channel is temporarily unavailable.",
};

function isSuccessfulStatus(status) {
  return status >= 200 && status < 300;
}

function segment(id) {
  if (typeof id !== "string" || !id.trim() || id === "." || id === "..") {
    throw new Error("Enter a valid MeetStream resource ID.");
  }
  return encodeURIComponent(id);
}

export default {
  type: "app",
  app: "meetstream_ai",
  propDefinitions: {
    botId: {
      type: "string",
      label: "Bot ID",
      description: "The `bot_id` returned by **Create Bot**, for example `00000000-0000-4000-8000-000000000003`.",
    },
    transcriptId: {
      type: "string",
      label: "Transcript ID",
      description: "The `transcript_id` returned by **Create Bot** when transcription is enabled, for example `00000000-0000-4000-8000-000000000004`. Omit it to read the bot's first transcript.",
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.meetstream.ai/api/v1";
    },
    _headers() {
      const key = this.$auth?.api_key?.trim();
      if (!key) throw new Error("Connect a MeetStream AI account with its API key.");
      return {
        Authorization: `Token ${key}`,
      };
    },
    async _makeRequest({
      $, path, headers, returnFullResponse = false, validateStatus = isSuccessfulStatus, ...opts
    }) {
      const authHeaders = this._headers();
      let response;
      try {
        response = await axios($, {
          ...opts,
          url: this._baseUrl() + path,
          headers: {
            ...headers,
            ...authHeaders,
          },
          maxRedirects: 0,
          timeout: 30000,
          debug: false,
          // Handle HTTP failures here so the platform does not export a provider error body.
          validateStatus: () => true,
          returnFullResponse: true,
        });
      } catch (error) {
        throw new Error(`MeetStream request failed: ${error.code || "network error"}`);
      }
      const {
        data, status, statusText, headers: responseHeaders,
      } = response;
      if (!validateStatus(status)) {
        const hint = STATUS_HINTS[status] || "Inspect the request in your MeetStream dashboard.";
        const retryAfter = responseHeaders?.["retry-after"];
        const retry = /^\d{1,8}$/.test(retryAfter || "")
          ? ` Retry after ${retryAfter} seconds.`
          : "";
        const failure = new Error(`MeetStream HTTP ${status}: ${hint}${retry}`);
        failure.status = status;
        throw failure;
      }
      return returnFullResponse
        ? {
          data,
          status,
          statusText,
          headers: responseHeaders,
        }
        : data;
    },
    createBotInstance(opts = {}) {
      const hasKey = Boolean(opts.headers?.["Idempotency-Key"]);
      return this._makeRequest({
        method: "POST",
        path: "/bots/create_bot",
        validateStatus: (status) => isSuccessfulStatus(status) || (status === 507 && hasKey),
        ...opts,
      });
    },
    getBotStatus({
      botId, ...opts
    }) {
      return this._makeRequest({
        path: `/bots/${segment(botId)}/status`,
        ...opts,
      });
    },
    getRecordedAudio({
      botId, ...opts
    }) {
      return this._makeRequest({
        path: `/bots/${segment(botId)}/get_audio`,
        ...opts,
      });
    },
    getTranscriptions({
      botId, ...opts
    }) {
      return this._makeRequest({
        path: `/bots/${segment(botId)}/transcriptions`,
        ...opts,
      });
    },
    getTranscript({
      botId, transcriptId, ...opts
    }) {
      const resource = transcriptId
        ? `transcript/${segment(transcriptId)}`
        : `bots/${segment(botId)}`;
      return this._makeRequest({
        path: `/${resource}/get_transcript`,
        ...opts,
      });
    },
    removeBotInstance({
      botId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/bots/${segment(botId)}/remove_bot`,
        ...opts,
      });
    },
    createAgentConfig(opts) {
      return this._makeRequest({
        method: "POST",
        path: "/mia",
        ...opts,
      });
    },
    getParticipants({
      botId, ...opts
    }) {
      return this._makeRequest({
        path: `/bots/${segment(botId)}/get_participants`,
        ...opts,
      });
    },
    sendMessage({
      botId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/bots/${segment(botId)}/send_message`,
        ...opts,
      });
    },
  },
};
