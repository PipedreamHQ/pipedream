import domaintrips from "../../domaintrips.app.mjs";

export default {
  key: "domaintrips-detect-tech-stack",
  name: "Detect Tech Stack",
  description: "Detect the CMS, frameworks, analytics, CDN, servers and other technologies a website uses, with versions and confidence. [See the documentation](https://domaintrips.com/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    domaintrips,
    url: {
      propDefinition: [
        domaintrips,
        "url",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.domaintrips.runTool({
      $,
      tool: "tech-stack-detector",
      data: {
        url: this.url,
      },
    });
    $.export("$summary", `Successfully detected the tech stack of \`${this.url}\``);
    return response;
  },
};
