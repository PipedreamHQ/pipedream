import crossly from "../../crossly.app.mjs";

export default {
  key: "crossly-list-sales",
  name: "List Sales",
  description: "List sales, newest first by detection time, with sale price, marketplace fee and net profit."
    + " Each sale links to its order: use **Get Order** with the `orderId` field for shipping details."
    + " [See the documentation](https://crossly.net/docs/api-sales#list-sales)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    crossly,
    maxResults: {
      propDefinition: [
        crossly,
        "maxResults",
      ],
    },
  },
  async run({ $ }) {
    const rows = [];
    for await (const row of this.crossly.paginate({
      fn: (opts) => this.crossly.listSales({
        $,
        ...opts,
      }),
      max: this.maxResults,
    })) rows.push(row);
    $.export("$summary", `Retrieved ${rows.length} sale(s)`);
    return rows;
  },
};
