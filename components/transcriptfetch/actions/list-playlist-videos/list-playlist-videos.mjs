import app from "../../transcriptfetch.app.mjs";

export default {
  key: "transcriptfetch-list-playlist-videos",
  name: "List Playlist Videos",
  description: "Lists the videos in a YouTube or TikTok playlist. Each video can be passed to **Get Transcript**. [See the documentation](https://transcriptfetch.com/docs/youtube/playlist)",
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
    playlist: {
      propDefinition: [
        app,
        "playlist",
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
    const response = await this.app.listPlaylistVideos({
      $,
      playlist: this.playlist,
      limit: this.limit,
      cursor: this.cursor,
    });
    const count = response?.data?.videos?.length;
    $.export("$summary", `Successfully listed videos in the playlist${typeof count === "number"
      ? ` (${count} videos)`
      : ""}`);
    return response;
  },
};
