import agentapigate from "../../agentapigate.app.mjs";

export default {
  key: "agentapigate-enrich-company",
  name: "Enrich Company",
  description: "Enrich a company venture profile or website contacts & tech stack by domain. [See the documentation](https://agentapigate.ai/docs)",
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
    domain: {
      type: "string",
      label: "Company Domain",
      description: "Corporate root domain or homepage URL (e.g. `stripe.com`, `linear.app`).",
    },
    enrichmentSource: {
      type: "string",
      label: "Enrichment Source",
      description: "Choose Crunchbase venture profile or website contacts & tech stack (e.g. `contactsAndTech` for website contacts and technology data).",
      options: [
        {
          label: "Crunchbase Venture Profile by Domain",
          value: "crunchbaseDomain",
        },
        {
          label: "Website Contacts & Tech Stack",
          value: "contactsAndTech",
        },
      ],
      optional: true,
      default: "crunchbaseDomain",
    },
    format: {
      propDefinition: [
        agentapigate,
        "format",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.agentapigate.enrichCompany({
      $,
      enrichmentSource: this.enrichmentSource,
      params: {
        domain: this.domain,
        format: this.format,
      },
    });
    $.export("$summary", `Successfully enriched company profile for ${this.domain}`);
    return response;
  },
};
