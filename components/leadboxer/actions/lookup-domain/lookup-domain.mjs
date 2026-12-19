import leadboxer from "../../leadboxer.app.mjs";
import { lookupOrNotFound } from "../../common/utils.mjs";

export default {
  key: "leadboxer-lookup-domain",
  name: "Lookup Company Domain",
  description: "Enrich a company domain with firmographics: name, industry, employee range, description, address and social links. Costs 10 credits per request. [See the documentation](https://developers.leadboxer.com/reference/lookupdomain)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    leadboxer,
    domain: {
      propDefinition: [
        leadboxer,
        "companyDomain",
      ],
      label: "Domain",
      description: "The company domain to look up, e.g. `example.com`",
    },
  },
  async run({ $ }) {
    const {
      found, data,
    } = await lookupOrNotFound(() => this.leadboxer.lookupDomain({
      $,
      params: {
        domain: this.domain,
      },
    }));
    $.export("$summary", found
      ? `Successfully looked up domain ${this.domain}`
      : `No company found for domain ${this.domain}`);
    return data;
  },
};
