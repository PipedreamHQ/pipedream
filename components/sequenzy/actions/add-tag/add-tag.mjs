import sequenzy from "../../sequenzy.app.mjs";

export default {
  key: "sequenzy-add-tag",
  name: "Add Tag",
  description: "Add a tag to a subscriber in Sequenzy. Creates the subscriber and tag definition automatically if they do not exist, and starts matching tag-triggered sequences when allowed by the API key. [See the documentation](https://docs.sequenzy.com/api-reference/subscribers/tags/add)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    sequenzy,
    email: {
      propDefinition: [
        sequenzy,
        "email",
      ],
    },
    tag: {
      propDefinition: [
        sequenzy,
        "tag",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.sequenzy.addTag({
      $,
      data: {
        email: this.email,
        tag: this.tag,
      },
    });

    $.export("$summary", `Successfully added tag "${this.tag}" to ${this.email}`);

    return response;
  },
};
