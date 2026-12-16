import { ConfigurationError } from "@pipedream/platform";
import zebracat from "../../zebracat.app.mjs";
import constants from "../../common/constants.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "zebracat-generate-video",
  name: "Generate Video",
  description: "Make a planned video, paid from your Zebracat API balance, when its price is within your limit. The video must be at the `plan_ready` stage: check with **Get Video**, or run this step from **New Plan Ready (Instant)**. If the price is unknown, over the limit or above your balance, nothing is spent. Running the step twice for the same plan makes one video. [See the documentation](https://api.zebracat.ai/docs/guides/video-lifecycle)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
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
    maxUsd: {
      type: "string",
      label: "Price Limit (USD)",
      description: "The most this video may cost, in US dollars, e.g. `3.50`. A video that costs more is not made. **Get Video Quote** shows the exact price.",
    },
  },
  async run({ $ }) {
    const maxUsd = Number(this.maxUsd);
    if (!this.maxUsd || !Number.isFinite(maxUsd) || maxUsd < 0) {
      throw new ConfigurationError("Set **Price Limit (USD)** to a number of US dollars, e.g. `3.50`.");
    }

    const video = await this.zebracat.getVideo({
      $,
      videoId: this.videoId,
    });
    if (video.phase !== "plan_ready") {
      const reason = constants.NOT_READY_REASONS[video.phase] ?? `It is at the "${video.phase}" stage.`;
      throw new Error(`This video cannot be made now. ${reason} Nothing was spent.`);
    }

    const price = utils.checkPrice(video.quote, maxUsd);
    if (!price.ok) {
      throw new Error(`${price.reason} Nothing was spent.`);
    }

    // `rev` makes exactly the plan that was priced (the API answers 409 if the plan changed since),
    // and the key makes a retry of this step start one video, not two.
    const rev = video.plan_summary?.rev;
    const response = await this.zebracat.generateVideo({
      $,
      videoId: this.videoId,
      headers: {
        "Idempotency-Key": `pipedream-generate-${this.videoId}-${rev}`,
      },
      data: rev === undefined
        ? {}
        : {
          rev,
        },
    });
    $.export("$summary", `Started making video ${this.videoId} for $${video.quote.usd}`);
    return response;
  },
};
