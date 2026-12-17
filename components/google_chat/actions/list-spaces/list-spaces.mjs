import app from "../../google_chat.app.mjs";
import constants from "../common/constants.mjs";

export default {
  key: "google_chat-list-spaces",
  name: "List Spaces",
  description: "Lists the Google Chat spaces the connected user is a member of. Use it to find a space by name or to get the space ID that other Google Chat actions need. To get one space whose ID you already have, use **Get Space** instead. Group chats and DMs aren't listed until the first message is sent. Returns up to 100 spaces by default, plus a `nextPageToken` when there are more: pass it as **Page Token** to get the next page. Example: spaceType=[`SPACE`] → `spaces` with `name` (`spaces/AAAAabc123`), `displayName` and `type`. [See the documentation](https://developers.google.com/chat/api/reference/rest/v1/spaces/list)",
  version: "0.0.5",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    app,
    pageSize: {
      propDefinition: [
        app,
        "pageSize",
      ],
      description: "The maximum number of spaces to return. If unspecified, at most 100 spaces are returned. Example: `50`.",
    },
    pageToken: {
      propDefinition: [
        app,
        "pageToken",
      ],
      description: "Use the `nextPageToken` from the previous **List Spaces** response to retrieve the subsequent page. Keep **Space Type** and **Page Size** the same as in the call that returned the token; changing them can give unexpected results. Example: `CiAKGjBpNDd2Nmp2Zml2cXRwYjBpOXA`.",
    },
    spaceType: {
      type: "string[]",
      label: "Space Type",
      description: "You can filter spaces by the space type.",
      optional: true,
      options: constants.LIST_SPACES_SPACE_TYPE_OPTIONS,
    },
  },
  async run({ $ }) {
    const response = await this.app.listSpaces({
      $,
      params: {
        pageSize: this.pageSize,
        pageToken: this.pageToken,
        filter: this.spaceType?.map((type) => `spaceType = "${type}"`).join(" OR "),
      },
    });
    $.export("$summary", `Successfully fetched ${response.spaces?.length || 0} spaces`);
    return response;
  },
};
