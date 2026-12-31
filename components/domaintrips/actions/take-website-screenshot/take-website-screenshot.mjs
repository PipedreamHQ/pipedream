import fs from "fs";
import domaintrips from "../../domaintrips.app.mjs";

export default {
  key: "domaintrips-take-website-screenshot",
  name: "Take Website Screenshot",
  description: "Render a web page in a real browser and save a PNG, JPEG or WebP screenshot of the desktop or mobile view to `/tmp`. [See the documentation](https://domaintrips.com/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    domaintrips,
    url: {
      propDefinition: [
        domaintrips,
        "url",
      ],
    },
    viewport: {
      type: "string",
      label: "Viewport",
      description: "Render the desktop or the mobile view of the page. E.g. `desktop`",
      options: [
        "desktop",
        "mobile",
      ],
      default: "desktop",
      optional: true,
    },
    fullPage: {
      type: "boolean",
      label: "Full Page",
      description: "Capture the whole page instead of the first screen. E.g. `true`",
      default: false,
      optional: true,
    },
    format: {
      type: "string",
      label: "Format",
      description: "The image format. E.g. `png`",
      options: [
        "png",
        "jpeg",
        "webp",
      ],
      default: "png",
      optional: true,
    },
    syncDir: {
      type: "dir",
      accessMode: "write",
      sync: true,
    },
  },
  async run({ $ }) {
    const response = await this.domaintrips.runTool({
      $,
      tool: "website-screenshot",
      data: {
        url: this.url,
        viewport: this.viewport,
        full_page: this.fullPage,
        format: this.format,
      },
    });
    const {
      image, ...details
    } = response.data;
    const extension = details.format || this.format || "png";
    const filePath = `/tmp/${details.host || "page"}-${Date.now()}.${extension}`;
    fs.writeFileSync(filePath, Buffer.from(image, "base64"));
    $.export("$summary", `Successfully saved a screenshot of \`${this.url}\` to \`${filePath}\``);
    return {
      ...response,
      data: {
        ...details,
        filePath,
      },
    };
  },
};
