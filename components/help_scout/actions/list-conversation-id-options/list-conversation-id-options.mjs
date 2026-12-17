import help_scout from "../../help_scout.app.mjs";

export default {
  key: "help_scout-list-conversation-id-options",
  name: "List Conversation ID Options",
  description: "Retrieves available options for the Conversation ID field.",
  version: "1.0.0",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    help_scout,
    cursor: {
      propDefinition: [
        help_scout,
        "cursor",
      ],
      description: "Opaque pagination cursor. Pass the `nextCursor` returned by a previous call to **List Conversation ID Options** to get the next page; leave empty for the first page. When `nextCursor` is `null`, there are no more pages. e.g. `eyJpZCI6MTIzNDV9`",
    },
  },
  async run({ $ }) {
    const {
      options, context,
    } = await help_scout.propDefinitions.conversationId.options.call(this.help_scout, {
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
