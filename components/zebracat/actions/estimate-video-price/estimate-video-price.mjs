import zebracat from "../../zebracat.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "zebracat-estimate-video-price",
  name: "Estimate Video Price",
  description: "Price a video brief before making anything. This is free and starts no video. The answer is an estimate: the exact price comes with the plan, from **Get Video Quote** after **Create Video**. [See the documentation](https://api.zebracat.ai/docs/guides/video-lifecycle)",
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
    brief: {
      propDefinition: [
        zebracat,
        "brief",
      ],
    },
    inputKind: {
      propDefinition: [
        zebracat,
        "inputKind",
      ],
    },
    mediaType: {
      propDefinition: [
        zebracat,
        "mediaType",
      ],
    },
    aspect: {
      propDefinition: [
        zebracat,
        "aspect",
      ],
    },
    seconds: {
      propDefinition: [
        zebracat,
        "seconds",
      ],
    },
    language: {
      propDefinition: [
        zebracat,
        "language",
      ],
    },
    quality: {
      propDefinition: [
        zebracat,
        "quality",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.zebracat.createVideo({
      $,
      data: utils.videoBody(this, {
        dryRun: true,
      }),
    });
    $.export("$summary", "Estimated the price of the brief");
    return response;
  },
};
