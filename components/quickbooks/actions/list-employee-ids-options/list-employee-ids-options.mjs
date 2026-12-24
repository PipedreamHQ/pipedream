import quickbooks from "../../quickbooks.app.mjs";

export default {
  key: "quickbooks-list-employee-ids-options",
  name: "List Employee IDs Options",
  description: "Retrieves available options for the Employee IDs field.",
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
    const options = await quickbooks.propDefinitions.employeeIds.options.call(this.quickbooks, {
      page: this.page,
    });
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
