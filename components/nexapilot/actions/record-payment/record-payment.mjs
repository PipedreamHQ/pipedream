import { parsePositiveAmount } from "../../common/utils.mjs";
import nexapilot from "../../nexapilot.app.mjs";

export default {
  key: "nexapilot-record-payment",
  name: "Record Payment",
  description: "Record a full or partial payment against an invoice. Automatically stops overdue follow-ups once the balance is settled. [See the documentation](https://nexapilot.xyz/developers)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    nexapilot,
    invoiceId: {
      propDefinition: [
        nexapilot,
        "invoiceId",
      ],
    },
    amount: {
      type: "string",
      label: "Amount Received",
      description: "Positive payment amount with up to 2 decimal places (e.g. `450.00`)",
    },
    paidAt: {
      type: "string",
      label: "Payment Date",
      description: "Date payment was received in `YYYY-MM-DD` format (defaults to today)",
      optional: true,
    },
    method: {
      type: "string",
      label: "Payment Method",
      description: "Payment method identifier (e.g. `bank_transfer`, `stripe`, `ach`, `wire`)",
      optional: true,
    },
    note: {
      type: "string",
      label: "Reference / Note",
      description: "Optional payment reference or reconciliation note",
      optional: true,
    },
  },
  async run({ $ }) {
    const amount = parsePositiveAmount(this.amount, "Amount Received");
    const response = await this.nexapilot.recordPayment({
      $,
      data: {
        invoice_id: this.invoiceId,
        amount,
        paid_at: this.paidAt,
        method: this.method,
        note: this.note,
      },
    });

    $.export("$summary", `Recorded payment of ${amount} for invoice ${this.invoiceId}`);
    return response;
  },
};
