import domaintrips from "../../domaintrips.app.mjs";

export default {
  key: "domaintrips-check-email-authentication",
  name: "Check Email Authentication",
  description: "Check a domain's SPF with its DNS lookup count, find DKIM keys and their strength, parse DMARC and explain alignment, with a score. Only DNS is read; no mail is sent. [See the documentation](https://domaintrips.com/docs)",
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
    dkimSelectors: {
      type: "string[]",
      label: "DKIM Selectors",
      description: "Extra DKIM selectors to check, such as `google` or `selector1`. Common selectors are always tried.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.domaintrips.runTool({
      $,
      tool: "spf-dkim-dmarc-checker",
      data: {
        domain: this.domain,
        dkim_selectors: this.dkimSelectors,
      },
    });
    $.export("$summary", `Successfully checked SPF, DKIM and DMARC for \`${this.domain}\``);
    return response;
  },
};
