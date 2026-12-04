// # Scopes (INTC-482). App-level scope data is in components/microsoft_onedrive/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET {/me/drive | /drives/{drive}}/items/{fileId}
//       requires: [[Files.Read]]
//   option_props: [drive, fileId]
//   requires: [[Files.Read]]
//   conditions:
//     - when: drive is a drive the user does not own (for example one from sharedWithMe; /drives/{drive}/items/{fileId})
//       requires: [[Files.Read.All]]
//       confidence: verified
//       notes: The driveitem-get docs list Files.Read for every drive, but GET on an item in a shared drive returned 403 with only Files.Read or only Files.ReadWrite, and succeeded with only Files.Read.All (finding 2).
//   confidence: verified
//   docs: ["https://learn.microsoft.com/en-us/graph/api/driveitem-get"]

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
