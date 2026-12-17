import app from "../../baltic_firms.app.mjs";

export default {
  key: "baltic_firms-search-companies",
  name: "Search Companies",
  description: "Search companies registered in Lithuania, Latvia and Estonia by name, registration code or VAT code. [See the documentation](https://www.balticfirms.eu/en/developers)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    query: {
      type: "string",
      label: "Search Text",
      description: "Company name, registration code or VAT code, for example `Telia` or `EE100070008`.",
    },
    country: {
      propDefinition: [
        app,
        "country",
      ],
      description: "Search one country only, e.g. `lt`. Leave empty to search Lithuania, Latvia and Estonia together.",
      optional: true,
    },
    status: {
      type: "string",
      label: "Status",
      description: "A text search covers every status by default. Pick one to narrow the results, e.g. `active` for operating companies only or `inactive` for closed ones.",
      options: [
        "active",
        "inactive",
        "all",
      ],
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Max Results",
      description: "How many companies to return, 1 to 50, e.g. `10`.",
      min: 1,
      max: 50,
      default: 10,
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.app.searchCompanies({
      $,
      params: {
        q: this.query,
        country: this.country,
        status: this.status,
        limit: this.limit,
      },
    });
    const count = response.data?.length ?? 0;
    $.export("$summary", `Found ${count} ${count === 1
      ? "company"
      : "companies"} matching "${this.query}"`);
    return response;
  },
};
