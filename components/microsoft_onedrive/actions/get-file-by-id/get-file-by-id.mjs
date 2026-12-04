// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/microsoft_onedrive/scopes.yaml.
// scopes:
//   calls:
//     - call: GET {/me/drive | /drives/{drive}}/items/{fileId}
//       requires: [[Files.Read]]
//   option_props: [drive, fileId]
//   requires: [[Files.Read]]
//   conditions:
//     - when: drive is a drive the user does not own (for example one from sharedWithMe;
//         /drives/{drive}/items/{fileId})
//       requires: [[Files.Read.All]]
//       confidence: verified
//   confidence: verified

import onedrive from "../../microsoft_onedrive.app.mjs";

export default {
  key: "microsoft_onedrive-get-file-by-id",
  name: "Get File by ID",
  description: "Retrieves a file by ID. [See the documentation](https://learn.microsoft.com/en-us/onedrive/developer/rest-api/api/driveitem_get)",
  version: "0.0.5",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    onedrive,
    drive: {
      propDefinition: [
        onedrive,
        "drive",
      ],
    },
    fileId: {
      propDefinition: [
        onedrive,
        "fileId",
      ],
      description: "The file to retrieve. You can either search for the file here, provide a custom *File ID*.",
    },
  },
  async run({ $ }) {
    const drivePath = this.onedrive._getDrivePath(this.drive);

    const response = await this.onedrive.client()
      .api(`${drivePath}/items/${this.fileId}`)
      .get();

    $.export("$summary", `Successfully retrieved file with ID: ${this.fileId}`);

    return response;
  },
};
