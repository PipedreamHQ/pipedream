import { ConfigurationError } from "@pipedream/platform";
import reachium from "../../reachium.app.mjs";

export default {
  key: "reachium-find-lead",
  name: "Find Lead",
  description: "Find one lead in the Reachium workspace by email address or LinkedIn profile URL."
    + " Returns the lead's profile (`lead.id`, name, job title, company, tags, notes, custom fields)"
    + " and `campaigns`, the campaigns the lead is enrolled in with its state and `chat_id` in each."
    + " Pass exactly one of `email` or `linkedinUrl`."
    + " Fails with a `not_found` error when no lead in this workspace matches."
    + " Use the returned `lead.id` with **Update Lead**."
    + " To browse every lead in a campaign instead, use **List Campaign Leads**."
    + " [See the documentation](https://app.reachium.io/api/v1/openapi.json)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    reachium,
    email: {
      type: "string",
      label: "Email",
      description: "The lead's email address (case-insensitive), e.g. `jane@acme.com`."
        + " Provide either this or `linkedinUrl`, not both.",
      optional: true,
    },
    linkedinUrl: {
      type: "string",
      label: "LinkedIn URL",
      description: "The lead's LinkedIn profile URL, e.g. `https://www.linkedin.com/in/janedoe`."
        + " Provide either this or `email`, not both.",
      optional: true,
    },
  },
  async run({ $ }) {
    if (!this.email === !this.linkedinUrl) {
      throw new ConfigurationError("Provide exactly one of Email or LinkedIn URL.");
    }
    const { data } = await this.reachium.findLead({
      $,
      params: {
        email: this.email,
        linkedin_url: this.linkedinUrl,
      },
    });
    $.export("$summary", `Found lead ${data.lead.id}: ${data.lead.name ?? this.email ?? this.linkedinUrl}`);
    return data;
  },
};
