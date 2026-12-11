import app from "../../transcriptfetch.app.mjs";

export default {
  key: "transcriptfetch-list-channel-videos",
  name: "List Channel Videos",
  description: "Lists the latest videos of a YouTube channel, or of a TikTok or Instagram profile, newest first. Each video can be passed to **Get Transcript**. [See the documentation](https://transcriptfetch.com/docs/youtube/channel-videos)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    channel: {
      propDefinition: [
        app,
        "channel",
      ],
    },
    limit: {
      propDefinition: [
        app,
        "limit",
      ],
    },
    cursor: {
      propDefinition: [
        app,
        "cursor",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.listChannelVideos({
      $,
      channel: this.channel,
      limit: this.limit,
      cursor: this.cursor,
    });
    const count = response?.data?.videos?.length;
    $.export("$summary", `Successfully listed videos for ${this.channel}${typeof count === "number"
      ? ` (${count} videos)`
      : ""}`);
    return response;
  },
};
