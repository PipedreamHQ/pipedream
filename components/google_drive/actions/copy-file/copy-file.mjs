import googleDrive from "../../google_drive.app.mjs";

export default {
  key: "google_drive-copy-file",
  name: "Copy File",
  description: "Create a copy of the specified file, optionally in a different folder and with a new name. Set **Destination Folder** to place the copy directly in that folder, for example when you can't add files to the source file's folder. [See the documentation](https://developers.google.com/drive/api/v3/reference/files/copy) for more information",
  version: "0.2.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    googleDrive,
    drive: {
      propDefinition: [
        googleDrive,
        "watchedDrive",
      ],
      optional: true,
    },
    fileId: {
      propDefinition: [
        googleDrive,
        "fileId",
        (c) => ({
          drive: c.drive,
        }),
      ],
      description: "The file to copy",
    },
    destinationFolder: {
      propDefinition: [
        googleDrive,
        "folderId",
        (c) => ({
          drive: c.drive,
        }),
      ],
      label: "Destination Folder",
      description: "The ID of the folder to create the copy in, which can be in My Drive or a shared drive. Use **Find Folder** to get a folder's ID (e.g. `1AbCdEfGhIjKlMnOpQrStUvWxYz`). If omitted, Google Drive chooses the location, usually the source file's folder. Set this if you can't add files to that folder.",
      optional: true,
    },
    name: {
      propDefinition: [
        googleDrive,
        "fileName",
      ],
      label: "New File Name",
      description: "The name of the copy (e.g. `Acme - Statement of Work`). If omitted, the copy is named `Copy of <original name>`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const resp = await this.googleDrive.copyFile(this.fileId, {
      requestBody: {
        name: this.name || undefined,
        parents: this.destinationFolder
          ? [
            this.destinationFolder,
          ]
          : undefined,
      },
    });
    $.export("$summary", `Successfully created a copy of the file, "${resp.name}"`);
    return resp;
  },
};
