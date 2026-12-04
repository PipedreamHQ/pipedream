import app from "../../google_chat.app.mjs";

export default {
  key: "google_chat-get-space",
  name: "Get Space",
  description: "Returns details about one Google Chat space: its display name, type, description and creation time. Use it when you already have a space ID and need that space's details. To find a space by name or see all spaces the user belongs to, use **List Spaces** instead. Example: spaceId=`AAAAabc123` → the space with its `name` (`spaces/AAAAabc123`), `displayName` and `spaceType`. [See the documentation](https://developers.google.com/chat/api/reference/rest/v1/spaces/get)",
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
  },
  async run({ $ }) {
    const response = await this.app.getSpace({
      $,
      spaceId: this.spaceId,
    });
    $.export("$summary", `Successfully fetched space "${response.name}"`);
    return response;
  },
};
