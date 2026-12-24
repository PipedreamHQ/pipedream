import quickbooks from "../../quickbooks.app.mjs";

export default {
  key: "quickbooks-list-purchase-order-id-options",
  name: "List Purchase Order ID Options",
  description: "Retrieves available options for the Purchase Order ID field.",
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
    const options = await quickbooks.propDefinitions.purchaseOrderId.options.call(this.quickbooks, {
      page: this.page,
    });
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
