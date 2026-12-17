import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "example_tool_39",
  propDefinitions: {
    webhookUrl: {
      type: "string",
      label: "Webhook URL",
      description: "The public webhook URL of your Example Tool 39 project",
      default: "https://example.com/",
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
