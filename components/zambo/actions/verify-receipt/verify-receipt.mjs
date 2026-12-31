import zambo from "../../zambo.app.mjs";

export default {
  key: "zambo-verify-receipt",
  name: "Verify a Receipt",
  description:
    "Verify an AER-1 receipt by ID. Zambo rechecks the saved record behind the receipt and reports whether it still matches what was issued, so a workflow can prove an AI agent's work was not changed after the fact. Verification is free and needs no key. [See the documentation](https://zambo.dev/docs)",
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
    const response = await this.zambo.verifyReceipt({
      $,
      receiptId: this.receiptId,
    });
    $.export(
      "$summary",
      `Checked receipt ${this.receiptId}`,
    );
    return response;
  },
};
