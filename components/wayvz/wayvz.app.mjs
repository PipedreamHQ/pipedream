import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "wayvz",
  propDefinitions: {
    sender: {
      type: "string",
      label: "Sender",
      description: "The name or number the message comes from: up to 11 letters or digits, or a phone number of up to 15 digits, for example `WAYVZ`.",
    },
    messageId: {
      type: "string",
      label: "Message ID",
      description: "The `messages[].messageId` from the **Send SMS** output, or the Client Message ID you set when sending, for example `order-123`.",
    },
  },
  methods: {
    _baseUrl() {
      return "https://api.wayvzgroup.com";
    },
    _headers() {
      return {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "Accept": "application/json",
      };
    },
    _makeRequest({
      $ = this, path, headers, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: {
          ...this._headers(),
          ...headers,
        },
        ...opts,
      });
    },
    sendMessages(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/messages",
        ...opts,
      });
    },
    getMessage({
      messageId, ...opts
    }) {
      return this._makeRequest({
        path: `/v1/messages/${encodeURIComponent(messageId)}`,
        ...opts,
      });
    },
    listMessages(opts = {}) {
      return this._makeRequest({
        path: "/v1/messages",
        ...opts,
      });
    },
  },
};
