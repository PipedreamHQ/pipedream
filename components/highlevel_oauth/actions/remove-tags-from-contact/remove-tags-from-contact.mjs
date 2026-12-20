import common from "../../common/base.mjs";

export default {
  ...common,
  key: "highlevel_oauth-remove-tags-from-contact",
  name: "Remove Tags from Contact",
  description: "Removes one or more tags from an existing contact, keeping its other tags. [See the documentation](https://marketplace.gohighlevel.com/docs/ghl/contacts/remove-tags)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    ...common.props,
    contactId: {
      propDefinition: [
        common.props.app,
        "contactId",
      ],
    },
    tags: {
      propDefinition: [
        common.props.app,
        "tags",
      ],
      description: "The tags to remove from the contact, e.g. `customer`",
    },
  },
  async run({ $ }) {
    const response = await this.app.removeTagsFromContact({
      $,
      contactId: this.contactId,
      data: {
        tags: this.tags,
      },
    });
    $.export("$summary", `Successfully removed ${this.tags.length} tag(s) from contact with ID: ${this.contactId}`);
    return response;
  },
};
