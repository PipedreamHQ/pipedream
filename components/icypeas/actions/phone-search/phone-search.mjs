import { ConfigurationError } from "@pipedream/platform";
import icypeas from "../../icypeas.app.mjs";

export default {
  key: "icypeas-phone-search",
  name: "Phone Search",
  description: "Finds the phone numbers of a person from their email address or their LinkedIn profile URL. The result is returned immediately. [See the documentation](https://api-doc.icypeas.com/reference/phone-search)",
  version: "0.0.2",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    icypeas,
    email: {
      propDefinition: [
        icypeas,
        "email",
      ],
      description: "The email address of the person, e.g. `jane@acme.com`. Provide either **Email** or **Profile URL**, not both.",
      optional: true,
    },
    profileUrl: {
      type: "string",
      label: "Profile URL",
      description: "The LinkedIn profile URL of the person, e.g. `https://www.linkedin.com/in/jane-doe`. Provide either **Email** or **Profile URL**, not both.",
      optional: true,
    },
  },
  async run({ $ }) {
    if (!this.email === !this.profileUrl) {
      throw new ConfigurationError("You must provide either an **Email** or a **Profile URL**, not both.");
    }

    const response = await this.icypeas.phoneSearch({
      $,
      data: {
        email: this.email || undefined,
        profileUrl: this.profileUrl || undefined,
      },
    });
    this.icypeas.throwIfUnsuccessful(response);

    const target = this.email || this.profileUrl;
    const count = response.phones?.length || 0;
    $.export("$summary", `Found ${count} phone number(s) for ${target}`);
    return response;
  },
};
