import pricesentry from "../../pricesentry.app.mjs";

export default {
  key: "pricesentry-list-map-exceptions",
  name: "List MAP Exceptions",
  description: "List recent MAP price-floor exceptions from the connected PriceSentry workspace. Use the returned observations for human review before contacting a reseller. [See the documentation](https://pricesentry.listingrail.com/openapi.json)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    pricesentry,
    limit: {
      propDefinition: [
        pricesentry,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const { exceptions = [] } = await this.pricesentry.listMapExceptions({
      $,
      limit: this.limit,
    });
    const label = exceptions.length === 1
      ? "MAP exception"
      : "MAP exceptions";
    $.export("$summary", `Found ${exceptions.length} ${label}`);
    return exceptions;
  },
};
