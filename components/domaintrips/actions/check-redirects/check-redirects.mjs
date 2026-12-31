import domaintrips from "../../domaintrips.app.mjs";

export default {
  key: "domaintrips-check-redirects",
  name: "Check Redirects",
  description: "Follow a URL's redirect chain hop by hop with status codes and timing, and report loops, HTTPS and www changes, and meta refresh or JavaScript redirects on the final page. [See the documentation](https://domaintrips.com/docs)",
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
      tool: "redirect-checker",
      data: {
        url: this.url,
      },
    });
    $.export("$summary", `Successfully checked the redirects of \`${this.url}\``);
    return response;
  },
};
