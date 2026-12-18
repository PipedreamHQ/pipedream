import zumpo from "../../zumpo.app.mjs";

export default {
  key: "zumpo-send-inbox-message",
  name: "Send Inbox Message",
  description:
    "Reply to an existing unified inbox conversation (Slack, Telegram, WhatsApp, Facebook Messenger, or Instagram DM). [See the documentation](https://docs.zumpo.io/api-reference)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    zumpo,
    accountId: {
      propDefinition: [
        zumpo,
        "accountId",
      ],
      description:
        "Zumpo account ID for a connected Slack, Telegram, WhatsApp, Facebook, or Instagram account.",
    },
    conversationId: {
      propDefinition: [
        zumpo,
        "conversationId",
        (c) => ({
          accountId: c.accountId,
        }),
      ],
    },
    message: {
      type: "string",
      label: "Message",
      description:
        "Text-only reply body (1-40000 characters; provider limits apply: Instagram 1000, Facebook 2000, Telegram/WhatsApp 4096).",
    },
    replyTo: {
      type: "string",
      label: "Reply To Message ID",
      description:
        "Optional message reference to thread or quote-reply to (supported on Slack, Telegram, and Facebook Messenger).",
      optional: true,
    },
    idempotencyKey: {
      propDefinition: [
        zumpo,
        "idempotencyKey",
      ],
    },
  },
  async run({ $ }) {
    const data = {
      accountId: this.accountId,
      message: this.message,
    };
    if (this.replyTo) {
      data.replyTo = this.replyTo;
    }

    const response = await this.zumpo.sendInboxMessage({
      $,
      conversationId: this.conversationId,
      data,
      idempotencyKey: this.idempotencyKey,
    });

    $.export(
      "$summary",
      `Sent inbox reply to conversation ${this.conversationId}`,
    );

    return response;
  },
};
