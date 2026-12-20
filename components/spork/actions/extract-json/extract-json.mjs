import spork from "../../spork.app.mjs";

export default {
  key: "spork-extract-json",
  name: "Extract JSON",
  description: "Extract schema-validated structured JSON from a rendered webpage URL. [See the documentation](https://spork.run/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    spork,
    url: {
      propDefinition: [
        spork,
        "url",
      ],
      description: "Public webpage URL to extract structured JSON from",
    },
    schema: {
      type: "string",
      label: "JSON Schema",
      description: "JSON Schema string defining the exact structured output shape",
    },
    instructions: {
      type: "string",
      label: "Instructions",
      description: "Optional extraction guidance for the model",
      optional: true,
    },
    store: {
      propDefinition: [
        spork,
        "store",
      ],
    },
  },
  async run({ $ }) {
    const parsedSchema = typeof this.schema === "string"
      ? JSON.parse(this.schema)
      : this.schema;

    const response = await this.spork.extractJson({
      $,
      data: {
        url: this.url,
        schema: parsedSchema,
        instructions: this.instructions,
        store: this.store,
      },
    });

    $.export("$summary", `Extracted structured JSON from ${this.url}`);
    return response;
  },
};
