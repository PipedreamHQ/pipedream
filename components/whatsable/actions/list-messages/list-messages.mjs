import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-list-messages",
  name: "List Messages",
  description: "Lists messages, newest first, optionally filtered by number, conversation, direction, status or time. Returns an array of messages. [See the documentation](https://docs.whatsable.app/api-reference/v1/messages/list-messages)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    whatsable,
    numberId: {
      propDefinition: [
        whatsable,
        "numberId",
      ],
    },
    conversationId: {
      type: "string",
      label: "Conversation ID",
      description: "Only include messages in this conversation. Use **List Conversations** to find it.",
      optional: true,
    },
    direction: {
      type: "string",
      label: "Direction",
      description: "Only include incoming or outgoing messages.",
      optional: true,
      options: [
        "inbound",
        "outbound",
      ],
    },
    status: {
      type: "string",
      label: "Status",
      description: "Only include messages with this delivery status.",
      optional: true,
      options: [
        "pending",
        "sent",
        "delivered",
        "read",
        "failed",
      ],
    },
    createdAfter: {
      type: "string",
      label: "Created After",
      description: "Only include messages created after this ISO 8601 date-time, e.g. `2026-11-01T00:00:00Z`.",
      optional: true,
    },
    createdBefore: {
      type: "string",
      label: "Created Before",
      description: "Only include messages created before this ISO 8601 date-time.",
      optional: true,
    },
    maxResults: {
      propDefinition: [
        whatsable,
        "maxResults",
      ],
    },
  },
  async run({ $ }) {
    const messages = await this.whatsable.getAll({
      $,
      fn: this.whatsable.listMessages,
      max: this.maxResults,
      params: {
        number_id: this.numberId,
        conversation_id: this.conversationId,
        direction: this.direction,
        status: this.status,
        created_after: this.createdAfter,
        created_before: this.createdBefore,
      },
    });
    $.export("$summary", `Retrieved ${messages.length} message${messages.length === 1
      ? ""
      : "s"}`);
    return messages;
  },
};
