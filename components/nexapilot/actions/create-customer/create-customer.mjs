import nexapilot from "../../nexapilot.app.mjs";

export default {
  key: "nexapilot-create-customer",
  name: "Create Customer",
  description: "Create a new B2B customer contact in NexaPilot. [See the documentation](https://nexapilot.xyz/developers)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    nexapilot,
    name: {
      type: "string",
      label: "Contact Name",
      description: "Full name of the billing contact (max 160 characters)",
    },
    company: {
      type: "string",
      label: "Company Name",
      description: "Company or organization name (max 160 characters)",
      optional: true,
    },
    email: {
      type: "string",
      label: "Billing Email",
      description: "Billing email address for automated reminders",
      optional: true,
    },
    phone: {
      type: "string",
      label: "Phone Number",
      description: "Phone number in E.164 format for WhatsApp or SMS reminders (e.g. `+14155551234`)",
      optional: true,
    },
    notes: {
      type: "string",
      label: "Internal Notes",
      description: "Internal credit-control notes for this customer",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.nexapilot.createCustomer({
      $,
      data: {
        name: this.name,
        company: this.company,
        email: this.email,
        phone: this.phone,
        notes: this.notes,
      },
    });

    $.export("$summary", `Successfully created customer "${this.name}"`);
    return response;
  },
};
