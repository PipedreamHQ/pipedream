import sequenzy from "../../sequenzy.app.mjs";

export default {
  key: "sequenzy-remove-tag",
  name: "Remove Tag",
  description: "Remove a tag from a subscriber in Sequenzy without deleting the subscriber or the tag definition. Use **Add Tag** to re-apply a removed tag. [See the documentation](https://docs.sequenzy.com/api-reference/subscribers/tags/remove)",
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
    const response = await this.sequenzy.removeTag({
      $,
      data: {
        email: this.email,
        tag: this.tag,
      },
    });

    if (response?.subscriberFound === false) {
      $.export("$summary", `Subscriber ${this.email} was not found; no tag removed`);
    } else if (response?.tag?.removed === false) {
      $.export("$summary", `Subscriber ${this.email} did not have tag "${this.tag}"`);
    } else {
      $.export("$summary", `Successfully removed tag "${this.tag}" from ${this.email}`);
    }

    return response;
  },
};
