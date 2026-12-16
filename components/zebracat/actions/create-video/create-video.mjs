import zebracat from "../../zebracat.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "zebracat-create-video",
  name: "Create Video",
  description: "Start a new AI video from an idea, a script or a link to a page. Zebracat writes the plan (script, scenes, voiceover) and prices it. Nothing is spent here: the video waits at its plan until **Generate Video** makes it. Returns the video's `task_id` for **Get Video**, **Get Video Quote** and **Generate Video**. To price a brief without starting a video, use **Estimate Video Price**. [See the documentation](https://api.zebracat.ai/docs/guides/video-lifecycle)",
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
      data: utils.videoBody(this),
    });
    $.export("$summary", `Started video ${response.task_id}. Zebracat is writing its plan.`);
    return response;
  },
};
