// # Scopes (INTC-482). App-level scope data is in components/sharepoint/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /sites/{siteId}
//       requires: [[Sites.Read.All]]
//   option_props: [siteId]
//   requires: [[Sites.Read.All]]
//   confidence: verified
//   docs: ["https://learn.microsoft.com/en-us/graph/api/site-get"]

import sharepoint from "../../sharepoint.app.mjs";

export default {
  key: "sharepoint-get-site",
  name: "Get Site",
  description:
    "Retrieve a site by its identifier."
    + " This is a direct path/ID lookup, so it's immediately consistent and returns newly created sites without indexing delay."
    + "\n\n"
    + "Use this when you know the site path; for discovery, use **Search Sites** or **List Sites**."
    + "\n\n"
    + "[See the documentation](https://learn.microsoft.com/en-us/graph/api/site-get?view=graph-rest-1.0&tabs=http)",
  version: "0.0.10",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    sharepoint,
    siteId: {
      propDefinition: [
        sharepoint,
        "siteId",
      ],
    },
    select: {
      propDefinition: [
        sharepoint,
        "select",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.sharepoint.getSite({
      $,
      siteId: this.siteId,
      params: {
        select: this.select,
      },
    });
    $.export("$summary", `Successfully retrieved site with ID: ${this.siteId}`);
    return response;
  },
};
