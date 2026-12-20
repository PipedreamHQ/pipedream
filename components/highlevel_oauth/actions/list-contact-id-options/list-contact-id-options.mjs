import highlevel_oauth from "../../highlevel_oauth.app.mjs";

export default {
  key: "highlevel_oauth-list-contact-id-options",
  name: "List Contact ID Options",
  description: "Retrieves available options for the Contact ID field, up to 100 contacts matching the query. Each option's `value` is a contact ID and its `label` is the contact's name or email. [See the documentation](https://marketplace.gohighlevel.com/docs/ghl/contacts/get-contacts)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    highlevel_oauth,
    query: {
      type: "string",
      label: "Query",
      description: "Text to match against contact names, emails and phone numbers, e.g. `jane@example.com`. Leave empty to list the first 100 contacts.",
      optional: true,
    },
  },
  async run({ $ }) {
    const options = await highlevel_oauth.propDefinitions.contactId.options
      .call(this.highlevel_oauth, {
        query: this.query,
      });
    $.export("$summary", `Successfully retrieved ${options.length} option${
      options.length === 1
        ? ""
        : "s"
    }`);
    return options;
  },
};
