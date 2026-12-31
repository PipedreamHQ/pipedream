import domaintrips from "../../domaintrips.app.mjs";

export default {
  key: "domaintrips-lookup-whois",
  name: "Lookup WHOIS",
  description: "Look up the registration record of a domain: registrar, registry, key dates, lifecycle phase, status codes explained, name servers and DNSSEC. Personal contact data is never returned. [See the documentation](https://domaintrips.com/docs)",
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
    domain: {
      propDefinition: [
        domaintrips,
        "domain",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.domaintrips.runTool({
      $,
      tool: "whois-lookup",
      data: {
        domain: this.domain,
      },
    });
    $.export("$summary", `Successfully looked up the WHOIS record of \`${this.domain}\``);
    return response;
  },
};
