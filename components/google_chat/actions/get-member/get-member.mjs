import app from "../../google_chat.app.mjs";

export default {
  key: "google_chat-get-member",
  name: "Get Member",
  description: "Returns details about one membership in a Google Chat space: the member, their role and when they joined. Use it when you already have a membership ID and need that one member's details. To see everyone in a space, use **List Members** instead, which also returns the IDs this action needs. Example: spaceId=`AAAAabc123`, memberId=`123456789012345678901` → the membership with its `name`, `state`, `role` and `member`. [See the documentation](https://developers.google.com/chat/api/reference/rest/v1/spaces.members/get)",
  version: "0.0.3",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    app,
    spaceId: {
      propDefinition: [
        app,
        "spaceId",
      ],
    },
    memberId: {
      propDefinition: [
        app,
        "memberId",
        (c) => ({
          spaceId: c.spaceId,
        }),
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.getMember({
      $,
      spaceId: this.spaceId,
      memberId: this.memberId,
    });
    $.export("$summary", `Successfully fetched member "${response.name}"`);
    return response;
  },
};
