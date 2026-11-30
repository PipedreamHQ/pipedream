import { ConfigurationError } from "@pipedream/platform";
import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-create-contact",
  name: "Create or Find Contact",
  description: "Finds a contact by phone number or WhatsApp user ID, or creates it if it does not exist. An existing contact keeps its name. Returns the contact, including its `id`. [See the documentation](https://docs.whatsable.app/api-reference/v1/contacts/create-contact)",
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
    phone: {
      propDefinition: [
        whatsable,
        "phone",
      ],
      description: "The contact's phone number in E.164 format, e.g. `+15551234567`. Provide this or **WhatsApp User ID**.",
    },
    waUserId: {
      propDefinition: [
        whatsable,
        "waUserId",
      ],
      description: "The contact's business-scoped WhatsApp user ID: a country code, a period, then letters and digits, e.g. `US.13491208655302741918`. Use **List Contacts** and read a contact's `wa_user_id`. Provide this or **Phone Number**.",
    },
    name: {
      type: "string",
      label: "Name",
      description: "The name to give the contact if it is created, e.g. `Ada Lovelace`.",
      optional: true,
    },
  },
  async run({ $ }) {
    if (!this.phone && !this.waUserId) {
      throw new ConfigurationError("Provide either **Phone Number** or **WhatsApp User ID**.");
    }
    const response = await this.whatsable.createContact({
      $,
      data: {
        phone: this.phone,
        wa_user_id: this.waUserId,
        name: this.name,
      },
    });
    $.export("$summary", `Found or created contact ${response.id}`);
    return response;
  },
};
