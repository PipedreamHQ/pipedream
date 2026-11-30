import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-list-conversations",
  name: "List Conversations",
  description: "Lists conversations, optionally filtered by number, label, unread state or a search term. Returns an array of conversations. [See the documentation](https://docs.whatsable.app/api-reference/v1/conversations/list-conversations)",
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
    labelId: {
      propDefinition: [
        whatsable,
        "labelId",
      ],
      description: "Only include conversations whose contact has this label. Use **List Labels** to see your labels.",
    },
    unread: {
      type: "boolean",
      label: "Unread",
      description: "Only include unread (`true`) or read (`false`) conversations.",
      optional: true,
    },
    query: {
      type: "string",
      label: "Search",
      description: "Search by contact name, @username, phone digits, or text in the last message.",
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
    const conversations = await this.whatsable.getAll({
      $,
      fn: this.whatsable.listConversations,
      max: this.maxResults,
      params: {
        number_id: this.numberId,
        label_id: this.labelId,
        unread: typeof this.unread === "boolean"
          ? String(this.unread)
          : undefined,
        query: this.query,
      },
    });
    $.export("$summary", `Retrieved ${conversations.length} conversation${conversations.length === 1
      ? ""
      : "s"}`);
    return conversations;
  },
};
