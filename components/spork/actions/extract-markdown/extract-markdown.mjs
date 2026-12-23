import spork from "../../spork.app.mjs";

export default {
  key: "spork-extract-markdown",
  name: "Extract Markdown",
  description: "Convert a rendered webpage or document URL (HTML, PDF, DOCX, XLSX, CSV) to clean Markdown. [See the documentation](https://spork.run/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    spork,
    url: {
      propDefinition: [
        spork,
        "url",
      ],
      description: "Public webpage or document URL to convert to Markdown",
    },
    onlyMainContent: {
      type: "boolean",
      label: "Only Main Content",
      description: "Strip navigation bars, footers, and chrome",
      optional: true,
    },
    store: {
      propDefinition: [
        spork,
        "store",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.spork.extractMarkdown({
      $,
      data: {
        url: this.url,
        only_main_content: this.onlyMainContent,
        store: this.store,
      },
    });

    $.export("$summary", `Extracted Markdown from ${this.url}`);
    return response;
  },
};
