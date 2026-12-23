import app from "../../proxycurl.app.mjs";

export default {
  name: "Find Social Media Profiles from Email",
  description: "Find the LinkedIn profile behind a work email. Cost: 13 credits/successful request. [See the documentation](https://peoplesearch.im/developers/migrate/proxycurl-alternative)",
  key: "proxycurl-find-social-media-profiles-from-email",
  version: "0.0.4",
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
      description: "Email to lookup.",
    },
    enrichProfile: {
      type: "boolean",
      label: "Enrich Profile",
      description: "Enrich the result with a cached LinkedIn profile of the LinkedIn Profile URL result (if any). It costs no extra credits.",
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
    const res = await this.app.findSocialMediaProfilesFromEmail(data);
    $.export("summary", `Profile successfully fetched from "${this.email}".`);
    return res;
  },
};
