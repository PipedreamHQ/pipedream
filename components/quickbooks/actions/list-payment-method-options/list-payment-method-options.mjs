import quickbooks from "../../quickbooks.app.mjs";

export default {
  key: "quickbooks-list-payment-method-options",
  name: "List Payment Method Options",
  description: "Retrieves available options for the Payment Method field.",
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
      propDefinition: [
        quickbooks,
        "page",
      ],
    },
  },
  async run({ $ }) {
    const options = await quickbooks.propDefinitions.paymentMethod.options.call(this.quickbooks, {
      page: this.page,
    });
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
