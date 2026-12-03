import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-list-contacts",
  name: "List Contacts",
  description: "Lists contacts, optionally filtered by phone, WhatsApp user ID, username, label, update time or a search term. Returns an array of contacts. [See the documentation](https://docs.whatsable.app/api-reference/v1/contacts/list-contacts)",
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
    phone: {
      propDefinition: [
        whatsable,
        "phone",
      ],
      description: "Only include the contact with this E.164 phone number, e.g. `+15551234567`.",
    },
    waUserId: {
      propDefinition: [
        whatsable,
        "waUserId",
      ],
      description: "Only include the contact with this business-scoped WhatsApp user ID: a country code, a period, then letters and digits, e.g. `US.13491208655302741918`. Run **List Contacts** without this filter and read a contact's `wa_user_id`.",
    },
    username: {
      type: "string",
      label: "Username",
      description: "Only include the contact with this WhatsApp username, without `@`, e.g. `ada`.",
      optional: true,
    },
    labelId: {
      propDefinition: [
        whatsable,
        "labelId",
      ],
    },
    updatedAfter: {
      type: "string",
      label: "Updated After",
      description: "Only include contacts updated after this ISO 8601 date-time, e.g. `2026-11-01T00:00:00Z`.",
      optional: true,
    },
    query: {
      propDefinition: [
        whatsable,
        "query",
      ],
    },
    maxResults: {
      propDefinition: [
        whatsable,
        "maxResults",
      ],
    },
  },
  async run({ $ }) {
    const contacts = await this.whatsable.getAll({
      $,
      fn: this.whatsable.listContacts,
      max: this.maxResults,
      params: {
        phone: this.phone,
        wa_user_id: this.waUserId,
        username: this.username,
        label_id: this.labelId,
        updated_after: this.updatedAfter,
        query: this.query,
      },
    });
    $.export("$summary", `Retrieved ${contacts.length} contact${contacts.length === 1
      ? ""
      : "s"}`);
    return contacts;
  },
};
