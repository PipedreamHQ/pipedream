import app from "../../checkdomainrating.app.mjs";

export default {
  key: "checkdomainrating-list-data-downloads",
  name: "List Data Downloads",
  description: "Lists the monthly data files your plan covers, newest first, each with a signed download link. Needs a monthly plan or a yearly data licence. [See the documentation](https://checkdomainrating.com/en/domain-rating-api)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    expiresIn: {
      type: "integer",
      label: "Link Lifetime (Seconds)",
      description: "How long each download link works, from 60 seconds to 86400 (one day). Defaults to 3600 (one hour).",
      min: 60,
      max: 86400,
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.app.listDownloads({
      $,
      params: {
        expires_in: this.expiresIn,
      },
    });
    $.export("$summary", `Found ${response.count} data file${response.count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
