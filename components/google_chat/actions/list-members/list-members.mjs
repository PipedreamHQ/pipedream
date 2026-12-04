import app from "../../google_chat.app.mjs";

export default {
  key: "google_chat-list-members",
  name: "List Members",
  description: "Lists the memberships in a Google Chat space, with each member's role and state. Use it to see who is in a space or to find a member ID for **Get Member**. To fetch one membership whose ID you already have, use **Get Member** instead. Returns up to 100 memberships by default, plus a `nextPageToken` when there are more: pass it as **Page Token** to get the next page. Example: spaceId=`AAAAabc123` → `memberships` with `name`, `role` and `member`. [See the documentation](https://developers.google.com/chat/api/reference/rest/v1/spaces.members/list)",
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
      description: "The maximum number of memberships to return. If unspecified, at most 100 memberships are returned. Example: `50`.",
    },
    pageToken: {
      propDefinition: [
        app,
        "pageToken",
      ],
      description: "Use the `nextPageToken` from the previous **List Members** response to retrieve the subsequent page. Keep **Space ID**, **Filter**, **Show Invited** and **Page Size** the same as in the call that returned the token; changing them can give unexpected results. Example: `CiAKGjBpNDd2Nmp2Zml2cXRwYjBpOXA`.",
    },
    filter: {
      type: "string",
      label: "Filter",
      description: "Specify a query filter by role and type. [See the documentation](https://developers.google.com/chat/api/reference/rest/v1/spaces.members/list#query-parameters)",
      optional: true,
    },
    showInvited: {
      type: "boolean",
      label: "Show Invited",
      description: "When true, also returns memberships associated with invited members, in addition to other types of memberships. If a filter is set, invited memberships that don't match the filter criteria aren't returned.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.app.listMembers({
      $,
      spaceId: this.spaceId,
      params: {
        showInvited: this.showInvited,
        filter: this.filter,
        pageSize: this.pageSize,
        pageToken: this.pageToken,
      },
    });
    $.export("$summary", `Successfully fetched ${response.memberships?.length || 0} memberships`);
    return response;
  },
};
