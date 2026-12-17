import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-list-labels",
  name: "List Labels",
  description: "Lists the labels in your Whatsable account. Returns an array of labels, each with its `id`, `name` and `color`. [See the documentation](https://docs.whatsable.app/api-reference/v1/labels/list-labels)",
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
    const labels = await this.whatsable.getAll({
      $,
      fn: this.whatsable.listLabels,
      max: this.maxResults,
    });
    $.export("$summary", `Retrieved ${labels.length} label${labels.length === 1
      ? ""
      : "s"}`);
    return labels;
  },
};
