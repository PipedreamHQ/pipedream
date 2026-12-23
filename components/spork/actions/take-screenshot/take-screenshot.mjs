import {
  SCREENSHOT_TYPES,
  VIEWPORT_PRESETS,
} from "../../common/constants.mjs";
import spork from "../../spork.app.mjs";

export default {
  key: "spork-take-screenshot",
  name: "Take Screenshot",
  description: "Capture a desktop, tablet, or mobile website screenshot with optional banner blocking. [See the documentation](https://spork.run/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    spork,
    url: {
      propDefinition: [
        spork,
        "url",
      ],
      description: "Public webpage URL to capture",
    },
    viewportPreset: {
      type: "string",
      label: "Viewport Preset",
      description: "Preset browser viewport size",
      options: VIEWPORT_PRESETS,
      optional: true,
    },
    fullPage: {
      type: "boolean",
      label: "Full Page",
      description: "Capture the full scrollable page height (2 credits)",
      optional: true,
    },
    blockBanners: {
      type: "boolean",
      label: "Block Banners",
      description: "Hide cookie consent banners before capturing",
      optional: true,
    },
    type: {
      type: "string",
      label: "Image Type",
      description: "Output image format",
      options: SCREENSHOT_TYPES,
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
    const response = await this.spork.takeScreenshot({
      $,
      data: {
        url: this.url,
        viewport_preset: this.viewportPreset,
        full_page: this.fullPage,
        block_banners: this.blockBanners,
        type: this.type,
        store: this.store,
      },
    });

    $.export("$summary", `Captured screenshot of ${this.url}`);
    return response;
  },
};
