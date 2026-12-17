import { ConfigurationError } from "@pipedream/platform";
import icypeas from "../../icypeas.app.mjs";

export default {
  key: "icypeas-email-search",
  name: "Email Search",
  description: "Starts a search for the professional email of a person from their name and company. The search runs asynchronously: pass the returned search ID to the **Get Single Search Result** action to get the email, or use the **New Single Search Result** source, which polls for new results on a timer. [See the documentation](https://api-doc.icypeas.com/reference/email-search)",
  version: "0.0.2",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    icypeas,
    firstname: {
      propDefinition: [
        icypeas,
        "firstname",
      ],
      optional: true,
    },
    lastname: {
      propDefinition: [
        icypeas,
        "lastname",
      ],
      optional: true,
    },
    domainOrCompany: {
      propDefinition: [
        icypeas,
        "domainOrCompany",
      ],
      description: "The domain or the company name of the person, e.g. `icypeas.com`.",
    },
  },
  async run({ $ }) {
    if (!this.firstname && !this.lastname) {
      throw new ConfigurationError("You must provide a **First Name**, a **Last Name**, or both.");
    }

    const response = await this.icypeas.emailSearch({
      $,
      data: {
        firstname: this.firstname || "",
        lastname: this.lastname || "",
        domainOrCompany: this.domainOrCompany,
      },
    });
    this.icypeas.throwIfUnsuccessful(response);

    $.export("$summary", `Started email search with ID ${response.item._id}`);
    return response;
  },
};
