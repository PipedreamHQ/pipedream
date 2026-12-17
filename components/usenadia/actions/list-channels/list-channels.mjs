import usenadia from "../../usenadia.app.mjs";

export default {
  key: "usenadia-list-channels",
  name: "List Channels",
  description: "List your connected social channels (Instagram, TikTok, YouTube, LinkedIn, X...). [See the documentation](https://usenadia.com/docs/public-api/integrations/overview#list-channels)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    usenadia,
    workspaceId: {
      propDefinition: [
        usenadia,
        "workspaceId",
      ],
    },
  },
  async run({ $ }) {
    const channels = await this.usenadia.listUsableChannels({
      $,
      workspaceId: this.workspaceId,
    });
    $.export("$summary", `Successfully retrieved ${channels.length} channel${channels.length === 1
      ? ""
      : "s"}`);
    return channels;
  },
};
