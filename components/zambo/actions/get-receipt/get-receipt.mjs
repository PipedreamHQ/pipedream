import zambo from "../../zambo.app.mjs";

export default {
  key: "zambo-get-receipt",
  name: "Get a Receipt",
  description:
    "Fetch the full AER-1 receipt record for a Zambo job by receipt ID: which tool ran, what it was given, what it returned, and when. Free, no key required. [See the documentation](https://zambo.dev/docs)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    zambo,
    receiptId: {
      propDefinition: [
        zambo,
        "receiptId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.zambo.getReceipt({
      $,
      receiptId: this.receiptId,
    });
    $.export(
      "$summary",
      `Fetched AER-1 receipt ${this.receiptId}`,
    );
    return response;
  },
};
