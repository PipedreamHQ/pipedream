import help_scout from "../../help_scout.app.mjs";

export default {
  key: "help_scout-list-customer-id-options",
  name: "List Customer ID Options",
  description: "Retrieves available options for the Customer ID field.",
  version: "0.1.0",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    help_scout,
    cursor: {
      type: "string",
      label: "Cursor",
      description: "The `nextCursor` returned by a previous call, to retrieve the next page of options. Leave empty for the first page.",
      optional: true,
    },
  },
  async run({ $ }) {
    const {
      options, context,
    } = await help_scout.propDefinitions.customerId.options.call(this.help_scout, {
      prevContext: {
        cursor: this.cursor,
      },
    });
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return {
      options,
      nextCursor: context.cursor,
    };
  },
};
