import axios from "axios";

const statusHints = {
  400: "Check the request fields and the model or provider configured in MeetStream.",
  401: "Reconnect the MeetStream account with a valid API key.",
  403: "Confirm that the bot or agent belongs to the connected account.",
  404: "Check the resource ID. Participant and recording files may appear after the meeting ends.",
  409: "Check the bot state and ensure transcription was enabled for transcript requests.",
  422: "Check the transcription run and provider configuration before starting a new run.",
  429: "The API rate limit was reached.",
  503: "The service or bot command channel is temporarily unavailable.",
};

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
      description: "The bot_id returned by Create Bot",
    },
    transcriptId: {
      type: "string",
      label: "Transcript ID",
      description: "An optional transcript_id for a specific transcription run. Defaults to the bot's first transcript.",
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
      path, headers, returnFullResponse = false, ...opts
    }) {
      try {
        delete opts.$;
        const response = await axios({
          ...opts,
          url: this._baseUrl() + path,
          headers: {
            ...headers,
            ...this._headers(),
          },
          maxRedirects: 0,
          timeout: 30000,
        });
        if (returnFullResponse) {
          const {
            data, status, statusText, headers,
          } = response;
          return {
            data,
            status,
            statusText,
            headers,
          };
        }
        return response.data;
      } catch (error) {
        if (!error.response) throw new Error(`MeetStream request failed: ${error.code || error.message}`);
        const {
          status, headers: responseHeaders,
        } = error.response;
        // Upstream errors may echo private inputs. Expose the status and safe recovery guidance.
        const hint = statusHints[status] || "Inspect the request in your MeetStream dashboard.";
        const retryAfter = responseHeaders?.["retry-after"];
        const retry = /^\d{1,8}$/.test(retryAfter || "")
          ? ` Retry after ${retryAfter} seconds.`
          : "";
        const failure = new Error(`MeetStream HTTP ${status}: ${hint}${retry}`);
        failure.status = status;
        throw failure;
      }
    },
    createBotInstance(opts = {}) {
      const hasKey = Boolean(opts.headers?.["Idempotency-Key"]);
      return this._makeRequest({
        method: "POST",
        path: "/bots/create_bot",
        validateStatus: (status) => (status >= 200 && status < 300) || (status === 507 && hasKey),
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
