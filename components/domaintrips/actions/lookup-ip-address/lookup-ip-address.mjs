import domaintrips from "../../domaintrips.app.mjs";

export default {
  key: "domaintrips-lookup-ip-address",
  name: "Lookup IP Address",
  description: "Look up an IP address, domain or ASN and return its location, network owner, ASN, reverse DNS and hosting flags. [See the documentation](https://domaintrips.com/docs)",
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
      tool: "ip-lookup",
      data: {
        query: this.query,
      },
    });
    $.export("$summary", `Successfully looked up \`${this.query}\``);
    return response;
  },
};
