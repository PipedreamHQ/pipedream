import { PDF_FORMATS } from "../../common/constants.mjs";
import spork from "../../spork.app.mjs";

export default {
  key: "spork-render-pdf",
  name: "Render PDF",
  description: "Render raw HTML markup or a public webpage URL to a print-ready PDF. [See the documentation](https://spork.run/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    spork,
    html: {
      type: "string",
      label: "HTML",
      description: "Raw HTML markup to render (provide either HTML or URL)",
      optional: true,
    },
    url: {
      propDefinition: [
        spork,
        "url",
      ],
      description: "Public webpage URL to render as PDF (provide either URL or HTML)",
      optional: true,
    },
    format: {
      type: "string",
      label: "Page Format",
      description: "Paper size format",
      options: PDF_FORMATS,
      optional: true,
    },
    landscape: {
      type: "boolean",
      label: "Landscape",
      description: "Render pages in landscape orientation",
      optional: true,
    },
    printBackground: {
      type: "boolean",
      label: "Print Background",
      description: "Include CSS background colors and images",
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
    if (!this.html && !this.url) {
      throw new Error("Provide either `html` or `url` to render a PDF.");
    }

    const response = await this.spork.renderPdf({
      $,
      data: {
        html: this.html,
        url: this.url,
        format: this.format,
        landscape: this.landscape,
        print_background: this.printBackground,
        store: this.store,
      },
    });

    $.export("$summary", `Rendered PDF (${response.job_id || "ok"})`);
    return response;
  },
};
