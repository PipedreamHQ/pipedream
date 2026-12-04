// # Scopes (INTC-482). App-level scope data is in components/sharepoint/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: PUT /sites/{siteId}/drives/{driveId}/root:/{name}:/content
//       requires: [[Files.ReadWrite.All, Sites.ReadWrite.All]]
//     - call: PUT /sites/{siteId}/drives/{driveId}/items/{folderId}:/{name}:/content
//       requires: [[Files.ReadWrite.All, Sites.ReadWrite.All]]
//   option_props: [siteId, driveId, folderId]
//   requires: [[Files.ReadWrite.All, Sites.ReadWrite.All]]
//   confidence: verified
//   docs: ["https://learn.microsoft.com/en-us/graph/api/driveitem-put-content"]

import sharepoint from "../../sharepoint.app.mjs";
import { getFileStreamAndMetadata } from "@pipedream/platform";

export default {
  key: "sharepoint-upload-file",
  name: "Upload File",
  description: "Upload a file to OneDrive. [See the documentation](https://learn.microsoft.com/en-us/onedrive/developer/rest-api/api/driveitem_put_content?view=odsp-graph-online)",
  version: "0.0.13",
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
    uploadFolderId: {
      propDefinition: [
        sharepoint,
        "folderId",
        (c) => ({
          siteId: c.siteId,
          driveId: c.driveId,
        }),
      ],
      label: "Upload Folder ID",
      description: "The ID of the folder where you want to upload the file. You can either search for the folder here or provide a custom *Folder ID*.",
    },
    filePath: {
      type: "string",
      label: "File Path or URL",
      description: "The file to upload. Provide either a file URL or a path to a file in the `/tmp` directory (for example, `/tmp/myFile.txt`)",
      format: "file-ref",
    },
    filename: {
      type: "string",
      label: "Name",
      description: "Name of the new uploaded file",
    },
    syncDir: {
      type: "dir",
      accessMode: "read",
      sync: true,
      optional: true,
    },
  },
  async run({ $ }) {
    const {
      siteId, driveId, uploadFolderId, filePath, filename,
    } = this;

    const {
      stream, metadata,
    } = await getFileStreamAndMetadata(filePath);
    const name = filename || metadata.name;

    const chunks = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    const response = await this.sharepoint.uploadFile({
      siteId,
      driveId,
      uploadFolderId,
      name,
      data: buffer,
    });

    if (response?.id) {
      $.export("$summary", `Successfully uploaded file with ID ${response.id}.`);
    }

    return response;
  },
};
