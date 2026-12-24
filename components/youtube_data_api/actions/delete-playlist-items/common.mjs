import { ConfigurationError } from "@pipedream/platform";

export default {
  async run({ $ }) {
    const itemIds = Array.isArray(this.videoIds)
      ? this.videoIds
      : [
        this.videoIds,
      ];
    if (itemIds.some((id) => typeof id !== "string" || !id.trim())) {
      throw new ConfigurationError("Each playlist item ID must be a non-empty string.");
    }

    const youtube = await this.youtubeDataApi.youtube();
    for (const id of itemIds) {
      await youtube.playlistItems.delete({
        id,
        onBehalfOfContentOwner: this.onBehalfOfContentOwner,
      });
    }
    $.export("$summary", `Successfully deleted ${itemIds.length} item${itemIds.length === 1
      ? ""
      : "s"} from playlist with ID ${this.playlistId}`);
  },
};
