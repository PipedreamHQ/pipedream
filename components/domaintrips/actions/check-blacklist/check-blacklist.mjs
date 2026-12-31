import domaintrips from "../../domaintrips.app.mjs";

export default {
  key: "domaintrips-check-blacklist",
  name: "Check Blacklist",
  description: "Check an IP address or domain against DNS blocklists used by mail servers and security filters, with a plain explanation of every listing. [See the documentation](https://domaintrips.com/docs)",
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
    query: {
      propDefinition: [
        domaintrips,
        "query",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.domaintrips.runTool({
      $,
      tool: "blacklist-checker",
      data: {
        query: this.query,
      },
    });
    const verdict = response.data?.verdict;
    $.export("$summary", verdict
      ? `Successfully checked \`${this.query}\`: ${verdict}`
      : `Successfully checked \`${this.query}\``);
    return response;
  },
};
