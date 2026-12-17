import app from "../../google_chat.app.mjs";
import constants from "../common/constants.mjs";

export default {
  key: "google_chat-list-messages",
  name: "List Messages",
  description: "Lists messages in a Google Chat space that the connected user is a member of, including messages from blocked members and spaces. Use it to read recent conversation in a space or to find a message ID for **Get Message**. To fetch one message whose ID you already have, use **Get Message** instead. Returns up to 25 messages by default, oldest first, plus a `nextPageToken` when there are more: pass it as **Page Token** to get the next page. Example: spaceId=`AAAAabc123`, orderBy=`createTime DESC` → the newest `messages` with `name`, `text`, `sender` and `createTime`. [See the documentation](https://developers.google.com/chat/api/reference/rest/v1/spaces.messages/list)",
  version: "0.0.4",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    app,
    spaceId: {
      propDefinition: [
        app,
        "spaceId",
      ],
    },
    pageSize: {
      propDefinition: [
        app,
        "pageSize",
      ],
      description: "The maximum number of messages returned. If unspecified, at most 25 are returned. Example: `50`.",
    },
    pageToken: {
      propDefinition: [
        app,
        "pageToken",
      ],
      description: "Use the `nextPageToken` from the previous **List Messages** response to retrieve the subsequent page. Keep **Space ID**, **Filter**, **Order By**, **Show Deleted** and **Page Size** the same as in the call that returned the token; changing them can give unexpected results. Example: `CiAKGjBpNDd2Nmp2Zml2cXRwYjBpOXA`.",
    },
    orderBy: {
      type: "string",
      label: "Order By",
      description: "Specify how the list of messages is ordered. The default ordering is createTime ASC.",
      optional: true,
      options: constants.LIST_MESSAGES_ORDER_BY_OPTIONS,
    },
    filter: {
      type: "string",
      label: "Filter",
      description: "Specify a query filter by date and thread name. [See the documentation](https://developers.google.com/chat/api/reference/rest/v1/spaces.messages/list#query-parameters)",
      optional: true,
    },
    showDeleted: {
      type: "boolean",
      label: "Show Deleted",
      description: "Whether to include deleted messages. Deleted messages include deleted time and metadata about their deletion, but message content is unavailable.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.app.listMessages({
      $,
      spaceId: this.spaceId,
      params: {
        showDeleted: this.showDeleted,
        filter: this.filter,
        orderBy: this.orderBy,
        pageSize: this.pageSize,
        pageToken: this.pageToken,
      },
    });
    $.export("$summary", `Successfully fetched ${response.messages?.length || 0} messages`);
    return response;
  },
};
