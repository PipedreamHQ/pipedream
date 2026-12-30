import quickbooks from "../../quickbooks.app.mjs";

export default {
  key: "quickbooks-list-customer-options",
  name: "List Customer Reference Options",
  description: "Lists one page (10 rows) of QuickBooks customers as `{value, label}` pairs, where `value` is the customer's ID and `label` is its display name."
    + " Use it to get an ID for another tool's `customerRefValue` input, such as **Create Invoice**."
    + " To find a customer by name use **Search Customers**; to read one customer's full record use **Get Customer**."
    + " `page` is zero-indexed, so page 0 returns customers 1-10 and page 1 returns 11-20; an empty array means there are no more customers."
    + " Example: page=1 → `[{\"value\": \"58\", \"label\": \"Acme Supplies\"}, ...]`."
    + " [See the documentation](https://developer.intuit.com/app/developer/qbo/docs/api/accounting/all-entities/customer#query-a-customer)",
  version: "0.0.3",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    quickbooks,
    page: {
      type: "integer",
      label: "Page",
      description: "Zero-indexed page of 10 customers to retrieve, e.g. `0` for the first page or `1` for the second.",
      min: 0,
      default: 0,
    },
  },
  async run({ $ }) {
    const { QueryResponse: queryResponse } = await this.quickbooks.query({
      $,
      params: {
        query: `select * from Customer startposition ${1 + (this.page * 10)} maxresults 10`,
      },
    });
    const options = (queryResponse?.Customer ?? []).map(({
      Id: value, DisplayName: label,
    }) => ({
      value,
      label,
    }));
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
