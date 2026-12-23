import app from "../../proxycurl.app.mjs";

export default {
  name: "Retrieve Company Metadata from LinkedIn",
  description: "Retrieve Company Metadata from LinkedIn URL. Cost: 1 credit/successful request. [See the documentation](https://peoplesearch.im/developers/migrate/proxycurl-alternative)",
  key: "proxycurl-retrieve-company-metadata-from-linkedin",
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
    url: {
      type: "string",
      label: "LinkedIn URL",
      description: "URL of the LinkedIn Company Profile to crawl.",
    },
  },
  async run({ $ }) {
    const data = {
      url: this.url,
    };
    const res = await this.app.retrieveCompanyMetadataFromLinkedin(data);
    $.export("summary", `Profile successfully fetched from "${this.url}".`);
    return res;
  },
};
