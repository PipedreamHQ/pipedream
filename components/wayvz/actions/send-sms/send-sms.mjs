import { ConfigurationError } from "@pipedream/platform";
import wayvz from "../../wayvz.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "wayvz-send-sms",
  name: "Send SMS",
  description: "Send an SMS to one or more phone numbers. [See the documentation](https://api.wayvzgroup.com/docs)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    wayvz,
    sender: {
      propDefinition: [
        wayvz,
        "sender",
      ],
    },
    to: {
      type: "string[]",
      label: "To",
      description: "One or more phone numbers in international format, with country code, for example `+971501234567`.",
    },
    text: {
      type: "string",
      label: "Message",
      description: "Up to 1,600 characters. Long texts are split into parts and billed per part.",
    },
    clientMessageId: {
      type: "string",
      label: "Client Message ID",
      description: "Your own ID for this message, unique in your account. Sending again with the same ID does not send a second message, and you can use it to look the message up later. Letters, digits, dots, underscores, colons and hyphens only. Only allowed with one recipient.",
      optional: true,
    },
    deliveryWebhookUrl: {
      type: "string",
      label: "Delivery Webhook URL",
      description: "Public `https://` URL that receives a delivery report when each message reaches a final status. Use the endpoint URL of the **New Delivery Report (Instant)** source to trigger a workflow.",
      optional: true,
    },
    callbackData: {
      type: "string",
      label: "Callback Data",
      description: "Any text you want back, such as JSON with your order ID. Returned unchanged in lookups, reports and webhooks. Up to 4,000 characters.",
      optional: true,
    },
    trafficType: {
      type: "string",
      label: "Traffic Type",
      description: "Use `transactional` for OTP and service messages, or `marketing` for promotions. Transactional traffic is always sent first.",
      options: [
        "transactional",
        "marketing",
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    const recipients = utils.parseRecipients(this.to);
    if (!recipients.length) {
      throw new ConfigurationError("Set at least one recipient phone number.");
    }
    if (this.clientMessageId && recipients.length > 1) {
      throw new ConfigurationError("Client Message ID can only be used with one recipient.");
    }

    const destinations = recipients.map((number) => ({
      to: number,
      ...(this.clientMessageId && {
        messageId: this.clientMessageId,
      }),
    }));

    const message = {
      sender: this.sender,
      destinations,
      content: {
        text: this.text,
      },
      ...(this.deliveryWebhookUrl && {
        webhooks: {
          delivery: {
            url: this.deliveryWebhookUrl,
          },
        },
      }),
      ...(this.callbackData && {
        callbackData: this.callbackData,
      }),
    };

    const response = await this.wayvz.sendMessages({
      $,
      data: {
        messages: [
          message,
        ],
        ...(this.trafficType && {
          options: {
            type: this.trafficType,
          },
        }),
      },
    });

    const count = recipients.length;
    $.export("$summary", `Successfully sent SMS to ${count} recipient${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
