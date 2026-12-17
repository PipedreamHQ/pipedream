import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-create-label",
  name: "Create Label",
  description: "Creates a label that can be applied to contacts. Returns the new label, including its `id`. [See the documentation](https://docs.whatsable.app/api-reference/v1/labels/create-label)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    whatsable,
    name: {
      type: "string",
      label: "Name",
      description: "A unique label name, up to 60 characters, e.g. `VIP customer`.",
    },
    color: {
      type: "string",
      label: "Color",
      description: "The label's color, one of the six palette tokens, e.g. `label-2`.",
      options: [
        "label-1",
        "label-2",
        "label-3",
        "label-4",
        "label-5",
        "label-6",
      ],
    },
    description: {
      type: "string",
      label: "Description",
      description: "A description of the label, up to 280 characters, e.g. `Customers with more than 5 orders`.",
      optional: true,
    },
    keywords: {
      type: "string[]",
      label: "Keywords",
      description: "Keywords for label automation, e.g. `[\"refund\", \"return\"]`.",
      optional: true,
    },
    numberIds: {
      propDefinition: [
        whatsable,
        "numberId",
      ],
      type: "string[]",
      label: "Number IDs",
      description: "Limit the label to these numbers. Use **List Numbers** and pass each number's `id`, e.g. `[\"cm2v8b1a00001qz8h3j4k5l6m\"]`. Leave blank for all numbers.",
    },
  },
  async run({ $ }) {
    const response = await this.whatsable.createLabel({
      $,
      data: {
        name: this.name,
        color: this.color,
        description: this.description,
        keywords: this.keywords,
        number_ids: this.numberIds,
      },
    });
    $.export("$summary", `Created label "${response.name}" (${response.id})`);
    return response;
  },
};
