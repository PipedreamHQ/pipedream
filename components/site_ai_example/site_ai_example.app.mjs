import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "site_ai_example",
  propDefinitions: {
    webhookUrl: {
      type: "string",
      label: "Webhook URL",
      description: "The public webhook URL of your Example Tool project (defaults to the Example Tool demo endpoint)",
      default: "https://example.com/api/webhook",
    },
  },
  methods: {
    sendWebhook({
      $, url, data,
    }) {
      return axios($, {
        method: "POST",
        url,
        data,
        headers: {
          "Content-Type": "application/json",
        },
      });
    },
  },
};
