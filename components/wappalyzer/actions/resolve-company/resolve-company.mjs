import wappalyzer from "../../wappalyzer.app.mjs";

export default {
  key: "wappalyzer-resolve-company",
  name: "Resolve Company",
  description: "Find the likely domain for a company with API v3. [See the documentation](https://www.wappalyzer.com/docs/api/v3/companies)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    wappalyzer,
    company: {
      type: "string",
      label: "Company Name",
      description: "The company name, such as Example Store.",
    },
    idempotencyKey: {
      propDefinition: [
        wappalyzer,
        "idempotencyKey",
      ],
    },
  },
  async run({ $ }) {
    const result = await this.wappalyzer.postV3({
      $,
      path: "companies/resolve",
      data: {
        name: this.company,
      },
      idempotencyKey: this.idempotencyKey,
    });
    $.export("$summary", "Completed Wappalyzer resolve company request.");
    return result;
  },
};
