import listingrail from "../../listingrail.app.mjs";

export default {
  key: "listingrail-list-sources",
  name: "List Sources",
  description: "List every portal source available for Listingrail Managed Data Feeds with its countries, accepted listing types and filters. Use **Search Listings** or **Create Monitor** with one of the returned `source` keys. [See the documentation](https://listingrail.com/docs/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    listingrail,
  },
  async run({ $ }) {
    const { sources } = await this.listingrail.listSources({
      $,
    });
    $.export("$summary", `Found ${sources.length} portal sources`);
    return sources;
  },
};
