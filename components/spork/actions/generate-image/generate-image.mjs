import {
  ASPECT_RATIOS,
  IMAGE_MODELS,
} from "../../common/constants.mjs";
import spork from "../../spork.app.mjs";

export default {
  key: "spork-generate-image",
  name: "Generate Image",
  description: "Generate an image from a text prompt using FLUX.2. [See the documentation](https://spork.run/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    spork,
    prompt: {
      type: "string",
      label: "Prompt",
      description: "Text prompt describing the image to generate",
    },
    model: {
      type: "string",
      label: "Model",
      description: "Image generation model tier",
      options: IMAGE_MODELS,
      optional: true,
    },
    aspectRatio: {
      type: "string",
      label: "Aspect Ratio",
      description: "Output image aspect ratio",
      options: ASPECT_RATIOS,
      optional: true,
    },
    transparentBackground: {
      type: "boolean",
      label: "Transparent Background",
      description: "Automatically remove the background (+1 credit)",
      optional: true,
    },
    store: {
      propDefinition: [
        spork,
        "store",
      ],
    },
    syncDir: {
      propDefinition: [
        spork,
        "syncDir",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.spork.generateImage({
      $,
      data: {
        prompt: this.prompt,
        model: this.model,
        aspect_ratio: this.aspectRatio,
        transparent_background: this.transparentBackground,
        store: this.store,
      },
    });

    $.export("$summary", `Generated image (${response.job_id || "ok"})`);
    return response;
  },
};
