import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-list-templates",
  name: "List Message Templates",
  description: "Lists WhatsApp message templates, optionally filtered by number, status, name or language. Returns an array of templates with their variables. [See the documentation](https://docs.whatsable.app/api-reference/v1/templates/list-templates)",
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
    numberId: {
      propDefinition: [
        whatsable,
        "numberId",
      ],
    },
    status: {
      type: "string",
      label: "Status",
      description: "Only include templates with this review status, e.g. `approved`. One of `pending`, `approved`, `rejected`, `paused` or `disabled`.",
      optional: true,
    },
    name: {
      type: "string",
      label: "Name",
      description: "Only include templates with this name, e.g. `order_shipped`.",
      optional: true,
    },
    language: {
      type: "string",
      label: "Language",
      description: "Only include templates in this language code, e.g. `en_US`.",
      optional: true,
    },
    maxResults: {
      propDefinition: [
        whatsable,
        "maxResults",
      ],
    },
  },
  async run({ $ }) {
    const templates = await this.whatsable.getAll({
      $,
      fn: this.whatsable.listTemplates,
      max: this.maxResults,
      params: {
        number_id: this.numberId,
        status: this.status,
        name: this.name,
        language: this.language,
      },
    });
    $.export("$summary", `Retrieved ${templates.length} template${templates.length === 1
      ? ""
      : "s"}`);
    return templates;
  },
};
