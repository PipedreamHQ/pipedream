import { ConfigurationError } from "@pipedream/platform";
import icypeas from "../../icypeas.app.mjs";

export default {
  key: "icypeas-bulk-phone-search",
  name: "Bulk Phone Search",
  description: "Finds the phone numbers of up to 50 people from their email addresses or LinkedIn profile URLs. The results are returned immediately, in the same order as the inputs. [See the documentation](https://api-doc.icypeas.com/reference/phone-search)",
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
    people: {
      type: "string[]",
      label: "People",
      description: "Between 1 and 50 email addresses or LinkedIn profile URLs. Emails and profile URLs can be mixed, e.g. `jane@acme.com`, `https://www.linkedin.com/in/john-doe`.",
    },
  },
  async run({ $ }) {
    if (!this.people?.length || this.people.length > 50) {
      throw new ConfigurationError("**People** must contain between 1 and 50 items.");
    }

    const response = await this.icypeas.bulkPhoneSearch({
      $,
      data: {
        data: this.people,
      },
    });
    this.icypeas.throwIfUnsuccessful(response);

    const found = (response.data || []).filter(({ status }) => status === "FOUND").length;
    $.export("$summary", `Found phone numbers for ${found} of ${this.people.length} people`);
    return response;
  },
};
