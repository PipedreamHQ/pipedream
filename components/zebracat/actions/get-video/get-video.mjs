import zebracat from "../../zebracat.app.mjs";

export default {
  key: "zebracat-get-video",
  name: "Get Video",
  description: "Get a video's stage, plan summary, price and links. `phase` is one of `planning`, `needs_input`, `plan_ready`, `generating`, `rendering`, `completed`, `failed` or `cancelled`. Once `completed`, `video_url` is the MP4 and `editor_url` opens it in the Zebracat editor. While Zebracat is still working, `poll_after_s` says how many seconds to wait before asking again. [See the documentation](https://api.zebracat.ai/docs/guides/video-lifecycle)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    zebracat,
    videoId: {
      propDefinition: [
        zebracat,
        "videoId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.zebracat.getVideo({
      $,
      videoId: this.videoId,
    });
    $.export("$summary", `Video ${this.videoId} is at the "${response.phase ?? response.status}" stage`);
    return response;
  },
};
