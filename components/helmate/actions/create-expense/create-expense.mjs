import helmate from "../../helmate.app.mjs";

export default {
  key: "helmate-create-expense",
  name: "Create Expense",
  description: "Create an expense on a Helmate project. [See the docs](https://helmate.ai/en/api).",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    helmate,
    projectId: {
      propDefinition: [
        helmate,
        "projectId",
      ],
    },
    amount: {
      type: "string",
      label: "Amount",
      description: "Expense amount (number)",
    },
    description: {
      type: "string",
      label: "Description",
      description: "What the expense is for",
      optional: true,
    },
    date: {
      type: "string",
      label: "Date",
      description: "Expense date (YYYY-MM-DD)",
      optional: true,
    },
    vendorName: {
      type: "string",
      label: "Vendor name",
      description: "Optional vendor / supplier name",
      optional: true,
    },
  },
  async run({ $ }) {
    const amount = Number(this.amount);
    if (Number.isNaN(amount)) {
      throw new Error("Amount must be a number");
    }
    const response = await this.helmate.createExpense({
      $,
      projectId: this.projectId,
      data: {
        amount,
        description: this.description,
        date: this.date,
        vendorName: this.vendorName,
      },
    });
    $.export("$summary", `Created expense on project ${this.projectId}`);
    return response;
  },
};
