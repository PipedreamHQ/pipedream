import common from "../../common/base.mjs";

export default {
  ...common,
  key: "highlevel_oauth-add-tags-to-contact",
  name: "Add Tags to Contact",
  description: "Adds one or more tags to an existing contact, keeping the tags it already has. Use this instead of **Update Contact**, whose `tags` field replaces all of the contact's tags. [See the documentation](https://marketplace.gohighlevel.com/docs/ghl/contacts/add-tags)",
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
      description: "The tags to add to the contact, e.g. `customer`. Tags that don't exist yet in the location are created.",
    },
  },
  async run({ $ }) {
    const response = await this.app.addTagsToContact({
      $,
      contactId: this.contactId,
      data: {
        tags: this.tags,
      },
    });
    $.export("$summary", `Successfully added ${this.tags.length} tag(s) to contact with ID: ${this.contactId}`);
    return response;
  },
};
