import { CURRENCY_OPTIONS } from "../../common/constants.mjs";
import { parsePositiveAmount } from "../../common/utils.mjs";
import nexapilot from "../../nexapilot.app.mjs";

export default {
  key: "nexapilot-create-invoice",
  name: "Create Invoice",
  description: "Create a new multi-currency B2B invoice in NexaPilot. [See the documentation](https://nexapilot.xyz/developers)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    nexapilot,
    customerId: {
      propDefinition: [
        nexapilot,
        "customerId",
      ],
    },
    number: {
      type: "string",
      label: "Invoice Number",
      description: "Unique invoice reference (e.g. `INV-2026-104`, max 60 characters)",
    },
    amount: {
      type: "string",
      label: "Total Amount",
      description: "Positive invoice amount with up to 2 decimal places (e.g. `1250.00`)",
    },
    dueDate: {
      type: "string",
      label: "Due Date",
      description: "Payment due date in `YYYY-MM-DD` format",
    },
    issueDate: {
      type: "string",
      label: "Issue Date",
      description: "Invoice issue date in `YYYY-MM-DD` format (defaults to today)",
      optional: true,
    },
    currency: {
      type: "string",
      label: "Currency",
      description: "Three-letter ISO currency code (defaults to organization currency)",
      options: CURRENCY_OPTIONS,
      optional: true,
    },
    paymentLink: {
      type: "string",
      label: "Payment Link",
      description: "Optional `https://` payment link included in automated reminders",
      optional: true,
    },
    notes: {
      type: "string",
      label: "Invoice Notes",
      description: "Optional notes attached to the invoice",
      optional: true,
    },
  },
  async run({ $ }) {
    const amount = parsePositiveAmount(this.amount, "Total Amount");
    const response = await this.nexapilot.createInvoice({
      $,
      data: {
        customer_id: this.customerId,
        number: this.number,
        amount,
        due_date: this.dueDate,
        issue_date: this.issueDate,
        currency: this.currency,
        payment_link: this.paymentLink,
        notes: this.notes,
      },
    });

    $.export("$summary", `Successfully created invoice "${this.number}" (${amount})`);
    return response;
  },
};
