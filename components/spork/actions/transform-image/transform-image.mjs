import { IMAGE_FORMATS } from "../../common/constants.mjs";
import spork from "../../spork.app.mjs";

export default {
  key: "spork-transform-image",
  name: "Transform Image",
  description: "Resize, convert, or compress an image URL. [See the documentation](https://spork.run/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    spork,
    imageUrl: {
      propDefinition: [
        spork,
        "imageUrl",
      ],
    },
    format: {
      type: "string",
      label: "Format",
      description: "Target image format",
      options: IMAGE_FORMATS,
      optional: true,
    },
    width: {
      type: "integer",
      label: "Width",
      description: "Target width in pixels",
      optional: true,
    },
    height: {
      type: "integer",
      label: "Height",
      description: "Target height in pixels",
      optional: true,
    },
    quality: {
      type: "integer",
      label: "Quality",
      description: "Output compression quality (1-100)",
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
    const response = await this.spork.transformImage({
      $,
      data: {
        image_url: this.imageUrl,
        format: this.format,
        width: this.width,
        height: this.height,
        quality: this.quality,
        store: this.store,
      },
    });

    $.export("$summary", `Transformed image ${this.imageUrl}`);
    return response;
  },
};
