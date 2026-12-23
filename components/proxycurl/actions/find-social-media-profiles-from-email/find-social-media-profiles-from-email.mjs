import app from "../../proxycurl.app.mjs";

export default {
  name: "Find Social Media Profiles from Email",
  description: "Find the LinkedIn profile behind a work email. Cost: 13 credits/successful request. [See the documentation](https://peoplesearch.im/developers/migrate/proxycurl-alternative)",
  key: "proxycurl-find-social-media-profiles-from-email",
  version: "1.0.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    app,
    email: {
      type: "string",
      label: "Email",
      description: "Work email address to look up. Example: `jane.doe@example.com`",
    },
    enrichProfile: {
      type: "boolean",
      label: "Enrich Profile",
      description: "Include the full profile in the result, when one is found. It costs no extra credits. Example: `true` returns the profile, `false` returns only its LinkedIn URL.",
      optional: true,
      default: false,
    },
  },
  async run({ $ }) {
    const data = {
      email: this.email,
      enrich_profile: this.enrichProfile
        ? "enrich"
        : "skip",
    };
    const res = await this.app.findSocialMediaProfilesFromEmail(data, $);
    $.export("$summary", res.linkedin_profile_url
      ? `Found the LinkedIn profile behind "${this.email}".`
      : `No LinkedIn profile found for "${this.email}".`);
    return res;
  },
};
