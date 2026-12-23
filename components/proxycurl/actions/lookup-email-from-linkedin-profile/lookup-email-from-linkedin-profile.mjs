import app from "../../proxycurl.app.mjs";

export default {
  name: "Look Up Email from LinkedIn Profile",
  description: "Look up the work email address of a LinkedIn person profile. The address is in the response. Cost: 3 credits/successful request. [See the documentation](https://peoplesearch.im/developers/migrate/proxycurl-alternative)",
  key: "proxycurl-lookup-email-from-linkedin-profile",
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
    linkedinProfileUrl: {
      type: "string",
      label: "LinkedIn Profile URL",
      description: "LinkedIn profile URL of the person whose work email address you want. Example: `https://www.linkedin.com/in/williamhgates`",
    },
  },
  async run({ $ }) {
    const data = {
      linkedin_profile_url: this.linkedinProfileUrl,
    };
    const res = await this.app.lookupEmailFromLinkedinProfile(data, $);
    $.export("$summary", res.email
      ? `Found a work email for "${this.linkedinProfileUrl}".`
      : `No work email found for "${this.linkedinProfileUrl}".`);
    return res;
  },
};
