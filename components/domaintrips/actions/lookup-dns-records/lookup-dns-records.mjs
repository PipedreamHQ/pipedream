import domaintrips from "../../domaintrips.app.mjs";

export default {
  key: "domaintrips-lookup-dns-records",
  name: "Lookup DNS Records",
  description: "Look up the DNS records of a host from a public resolver and from the zone's own name servers, with TTLs and whether both answers match. [See the documentation](https://domaintrips.com/docs)",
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
    types: {
      type: "string[]",
      label: "Record Types",
      description: "The record types to look up, e.g. `[\"A\", \"MX\"]`. Leave empty for the common types.",
      options: [
        "A",
        "AAAA",
        "CNAME",
        "MX",
        "NS",
        "TXT",
        "SOA",
        "CAA",
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.domaintrips.runTool({
      $,
      tool: "dns-lookup",
      data: {
        domain: this.domain,
        types: this.types,
      },
    });
    $.export("$summary", `Successfully looked up the DNS records of \`${this.domain}\``);
    return response;
  },
};
