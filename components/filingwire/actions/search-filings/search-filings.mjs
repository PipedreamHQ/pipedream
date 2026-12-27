import filingwire from "../../filingwire.app.mjs";

export default {
  key: "filingwire-search-filings",
  name: "Search Filings",
  description: "Search public-record US business filings through the FilingWire Agency REST API, filtered by state, NAICS code, filing kind and since date. Requires a connected FilingWire Agency API key. [See the documentation](https://filings.listingrail.com/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    filingwire,
    state: {
      propDefinition: [
        filingwire,
        "state",
      ],
    },
    naics: {
      propDefinition: [
        filingwire,
        "naics",
      ],
    },
    filingKind: {
      propDefinition: [
        filingwire,
        "filingKind",
      ],
    },
    since: {
      propDefinition: [
        filingwire,
        "since",
      ],
    },
    limit: {
      propDefinition: [
        filingwire,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.filingwire.searchFilings({
      $,
      state: this.state,
      naics: this.naics,
      filingKind: this.filingKind,
      since: this.since,
      limit: this.limit,
    });
    const filings = response.filings || [];
    $.export(
      "$summary",
      `Returned ${filings.length} US business filing rows through the FilingWire Agency REST API`,
    );
    return filings;
  },
};
