import agentapigate from "../../agentapigate.app.mjs";

export default {
  key: "agentapigate-extract-webpage-markdown",
  name: "Extract Webpage Markdown",
  description: "Convert any public URL or PDF document into clean LLM-ready Markdown. [See the documentation](https://agentapigate.ai/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    agentapigate,
    url: {
      type: "string",
      label: "URL",
      description: "Public webpage or PDF URL to extract into Markdown (e.g. `https://example.com/pricing`).",
    },
    includeLinks: {
      type: "boolean",
      label: "Include Outbound Links",
      description: "Whether to include extracted outbound hyperlinks in the response (e.g. `false` to omit outbound links).",
      optional: true,
      default: true,
    },
    format: {
      propDefinition: [
        agentapigate,
        "format",
      ],
      default: "md",
    },
  },
  async run({ $ }) {
    const response = await this.agentapigate.extractWebpageMarkdown({
      $,
      params: {
        url: this.url,
        include_links: this.includeLinks,
        format: this.format,
      },
    });
    $.export("$summary", `Successfully extracted Markdown from ${this.url}`);
    return response;
  },
};
