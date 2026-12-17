import { ConfigurationError } from "@pipedream/platform";
import app from "../../imagineart.app.mjs";

const STYLES = [
  "grain",
  "silver",
  "golden",
  "arctic",
  "vivid",
  "monochrome",
  "midnight",
  "symmetry",
  "sunbaked",
  "dust",
  "polished",
  "dread",
  "bleached",
  "graphic",
  "neon",
  "honey",
  "shadow",
  "crystal",
  "kodak",
  "mist",
];

export default {
  key: "imagineart-generate-image",
  name: "Generate Image",
  description: "Start an image generation with ImagineArt 2.0 or 1.5 Pro. Generation is asynchronous and spends credits: this returns a generation `id` with status `pending`, so poll **Get Generation Status** until it is `completed` and read the image URLs from `images`. [See the documentation](https://platform.imagine.art/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    app,
    model: {
      type: "string",
      label: "Model",
      description: "The image model to run, e.g. `imagineart-2.0`.",
      options: [
        {
          label: "ImagineArt 2.0",
          value: "imagineart-2.0",
        },
        {
          label: "ImagineArt 1.5 Pro",
          value: "imagineart-1.5-pro",
        },
      ],
      default: "imagineart-2.0",
    },
    prompt: {
      propDefinition: [
        app,
        "prompt",
      ],
    },
    aspectRatio: {
      propDefinition: [
        app,
        "aspectRatio",
      ],
      description: "The shape of the output image, e.g. `16:9`. `21:9`, `4:5` and `5:4` are ImagineArt 2.0 only; `1:3` and `3:1` are 1.5 Pro only. Leave empty to use the model default.",
    },
    style: {
      type: "string",
      label: "Style",
      description: "A built-in look for ImagineArt 1.5 Pro only, e.g. `vivid`. Leave empty for no style.",
      options: STYLES,
      optional: true,
    },
  },
  async run({ $ }) {
    if (this.style && this.model !== "imagineart-1.5-pro") {
      throw new ConfigurationError("Style is only supported by ImagineArt 1.5 Pro. Pick that model or clear the style.");
    }
    const unsupported = this.model === "imagineart-2.0"
      ? [
        "1:3",
        "3:1",
      ]
      : [
        "21:9",
        "4:5",
        "5:4",
      ];
    if (unsupported.includes(this.aspectRatio)) {
      throw new ConfigurationError(`Aspect ratio ${this.aspectRatio} is not supported by ${this.model}.`);
    }
    const response = await this.app.generateImage({
      $,
      model: this.model,
      input: {
        prompt: this.prompt,
        aspect_ratio: this.aspectRatio,
        style: this.style,
      },
    });
    $.export("$summary", `Started image generation ${response.data.id} (${response.data.status})`);
    return response.data;
  },
};
