// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/sharepoint/scopes.yaml.
// scopes:
//   calls:
//     - call: POST /sites/{siteId}/drive/items/{fileId}/createLink
//       requires: [[Files.ReadWrite.All, Sites.ReadWrite.All]]
//   option_props: [siteId, driveId, fileId]
//   requires: [[Files.ReadWrite.All, Sites.ReadWrite.All]]
//   confidence: verified

import constants from "../../common/constants.mjs";
import sharepoint from "../../sharepoint.app.mjs";

export default {
  key: "sharepoint-create-link",
  name: "Create Link",
  description: "Create a sharing link for a DriveItem. [See the documentation](https://docs.microsoft.com/en-us/graph/api/driveitem-createlink?view=graph-rest-1.0&tabs=http)",
  version: "0.0.14",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    sharepoint,
    siteId: {
      propDefinition: [
        sharepoint,
        "siteId",
      ],
    },
    driveId: {
      propDefinition: [
        sharepoint,
        "driveId",
        (c) => ({
          siteId: c.siteId,
        }),
      ],
    },
    fileId: {
      propDefinition: [
        sharepoint,
        "fileId",
        (c) => ({
          siteId: c.siteId,
          driveId: c.driveId,
          excludeFolders: false,
        }),
      ],
    },
    type: {
      type: "string",
      label: "Type",
      description: "The type of sharing link to create. Either `view`, `edit`, or `embed`.",
      options: constants.SHARING_LINK_TYPE_OPTIONS,
    },
    scope: {
      type: "string",
      label: "Scope",
      description: "The scope of link to create. Either `anonymous` or `organization`.",
      options: constants.SHARING_LINK_SCOPE_OPTIONS,
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.sharepoint.createLink({
      $,
      siteId: this.siteId,
      fileId: this.fileId,
      data: {
        type: this.type,
        scope: this.scope,
      },
    });

    if (response?.id) {
      $.export("$summary", `Successfully created a sharing link with ID \`${response.id}\`.`);
    }

    return response;
  },
};
