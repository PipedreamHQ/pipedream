// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/sharepoint/scopes.yaml.
// scopes:
//   calls:
//     - call: GET /drives/{driveId}/items/{fileId}
//       requires: [[Files.Read.All, Sites.Read.All]]
//   option_props: [siteId, driveId, fileId]
//   requires: [[Files.Read.All, Sites.Read.All]]
//   confidence: verified

import sharepoint from "../../sharepoint.app.mjs";

export default {
  key: "sharepoint-get-file-by-id",
  name: "Get File by ID",
  description: "Retrieves a file by ID. [See the documentation](https://learn.microsoft.com/en-us/onedrive/developer/rest-api/api/driveitem_get)",
  version: "0.0.12",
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
        }),
      ],
      description: "The file to retrieve. You can either search for the file here or provide a custom *File ID*.",
    },
    select: {
      propDefinition: [
        sharepoint,
        "select",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.sharepoint.getDriveItem({
      $,
      siteId: this.siteId,
      fileId: this.fileId,
      params: {
        select: this.select,
      },
    });
    $.export("$summary", `Successfully retrieved file with ID: ${this.fileId}`);
    return response;
  },
};
