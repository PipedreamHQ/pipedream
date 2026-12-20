import { INVOICE_STATUS_OPTIONS } from "../../common/constants.mjs";
import nexapilot from "../../nexapilot.app.mjs";

export default {
  key: "nexapilot-list-invoices",
  name: "List Invoices",
  description: "List invoices with live balances, computed status, and days overdue. [See the documentation](https://nexapilot.xyz/developers)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    nexapilot,
    status: {
      type: "string",
      label: "Status",
      description: "Filter invoices by computed status",
      options: INVOICE_STATUS_OPTIONS,
      optional: true,
    },
    limit: {
      propDefinition: [
        nexapilot,
        "limit",
      ],
    },
    offset: {
      propDefinition: [
        nexapilot,
        "offset",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.nexapilot.listInvoices({
      $,
      params: {
        status: this.status,
        limit: this.limit,
        offset: this.offset,
      },
    });

    const count = response?.data?.length ?? 0;
    $.export("$summary", `Retrieved ${count} invoice${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
