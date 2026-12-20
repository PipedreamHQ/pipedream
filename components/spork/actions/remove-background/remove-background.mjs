import { BG_REMOVE_FORMATS } from "../../common/constants.mjs";
import spork from "../../spork.app.mjs";

export default {
  key: "spork-remove-background",
  name: "Remove Background",
  description: "Remove the background from an image URL to create a transparent cutout. [See the documentation](https://spork.run/docs/api)",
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
      description: "Output image format",
      options: BG_REMOVE_FORMATS,
      optional: true,
    },
    crop: {
      type: "boolean",
      label: "Crop",
      description: "Trim empty transparent margin around the subject",
      optional: true,
    },
    bgColor: {
      type: "string",
      label: "Background Color",
      description: "Optional solid hex background color (e.g. `#ffffff`)",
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
    const response = await this.spork.removeBackground({
      $,
      data: {
        image_url: this.imageUrl,
        format: this.format,
        crop: this.crop,
        bg_color: this.bgColor,
        store: this.store,
      },
    });

    $.export("$summary", `Removed background from ${this.imageUrl}`);
    return response;
  },
};
