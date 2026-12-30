import quickbooks from "../../quickbooks.app.mjs";

export default {
  key: "quickbooks-list-currency-options",
  name: "List Currency Code Options",
  description: "Lists the currencies enabled for this QuickBooks company as `{value, label}` pairs, where `value` is the 3-letter ISO 4217 code (e.g. `CAD`) and `label` is `CODE - Name`, with `(home)` appended for the company's home currency. A home currency that isn't in the enabled-currency list is labelled with its code only, e.g. `CAD (home)`."
    + " Use it to get a valid value for another tool's `currencyRefValue` input, such as **Create Invoice**, or to check which currency is the home currency."
    + " Page 0 also includes the home currency when it isn't in the company's enabled-currency list, so it is always present on page 0."
    + " `page` is zero-indexed, with 10 currencies per page; an empty array means there are no more."
    + " Example: page=0 → `[{\"value\": \"CAD\", \"label\": \"CAD (home)\"}, {\"value\": \"USD\", \"label\": \"USD - United States Dollar\"}]`."
    + " [See the documentation](https://developer.intuit.com/app/developer/qbo/docs/api/accounting/all-entities/companycurrency#query-a-companycurrency-object)",
  version: "1.0.0",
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
      description: "Zero-indexed page of 10 currencies to retrieve, e.g. `0` for the first page.",
      min: 0,
      default: 0,
    },
  },
  async run({ $ }) {
    const { QueryResponse: queryResponse } = await this.quickbooks.query({
      $,
      params: {
        query: `select * from CompanyCurrency startposition ${1 + (this.page * 10)} maxresults 10`,
      },
    });
    const currencies = queryResponse?.CompanyCurrency ?? [];

    let homeCode;
    if (this.page === 0) {
      const preferences = await this.quickbooks._makeRequest({
        $,
        path: `company/${this.quickbooks._companyId()}/preferences`,
      });
      homeCode = preferences?.Preferences?.CurrencyPrefs?.HomeCurrency?.value;
    }

    const options = currencies.map(({
      Code: code, Name: name,
    }) => ({
      value: code,
      label: `${code} - ${name}${code === homeCode
        ? " (home)"
        : ""}`,
    }));
    if (homeCode && !options.some(({ value }) => value === homeCode)) {
      options.unshift({
        value: homeCode,
        label: `${homeCode} (home)`,
      });
    }

    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
