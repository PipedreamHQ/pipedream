import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-list-numbers",
  name: "List Numbers",
  description: "Lists the WhatsApp numbers this API key may use. Returns an array of numbers, each with its `id` (use it as **From Number** or **Number ID**), `phone` and `display_name`. [See the documentation](https://docs.whatsable.app/api-reference/v1/numbers/list-numbers)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    whatsable,
    maxResults: {
      propDefinition: [
        whatsable,
        "maxResults",
      ],
    },
  },
  async run({ $ }) {
    const numbers = await this.whatsable.getAll({
      $,
      fn: this.whatsable.listNumbers,
      max: this.maxResults,
    });
    $.export("$summary", `Retrieved ${numbers.length} number${numbers.length === 1
      ? ""
      : "s"}`);
    return numbers;
  },
};
