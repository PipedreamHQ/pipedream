import zebracat from "../../zebracat.app.mjs";

export default {
  key: "zebracat-get-video-quote",
  name: "Get Video Quote",
  description: "Get the exact price of a planned video, in US dollars and credits, and whether your API balance covers it. The price is final once the video's plan is ready. [See the documentation](https://api.zebracat.ai/docs/guides/video-lifecycle)",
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
    const response = await this.zebracat.getQuote({
      $,
      videoId: this.videoId,
    });
    $.export("$summary", `Got the quote for video ${this.videoId}`);
    return response;
  },
};
