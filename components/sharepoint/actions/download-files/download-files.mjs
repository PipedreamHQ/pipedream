// # Scopes (INTC-482). App-level scope data is in components/sharepoint/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /drives/{driveId}/items/{id}
//       requires: [[Files.Read.All, Sites.Read.All]]
//     - call: GET /drives/{driveId}/items/{id}/content
//       requires: [[Files.Read.All, Sites.Read.All]]
//   option_props: [siteId, driveId, folderId, fileOrFolderId]
//   requires: [[Files.Read.All, Sites.Read.All]]
//   confidence: verified
//   docs: ["https://learn.microsoft.com/en-us/graph/api/driveitem-get-content"]

import sharepoint from "../../sharepoint.app.mjs";
import utils from "../../common/utils.mjs";
import { filePickerMethods } from "../../common/file-picker-base.mjs";

export default {
  key: "sharepoint-download-files",
  name: "Download Files",
  description: "Browse and select files from SharePoint and get their metadata along with pre-authenticated download URLs (valid ~1 hour). [See the documentation](https://learn.microsoft.com/en-us/graph/api/driveitem-get)",
  version: "0.0.8",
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
      withLabel: true,
    },
    driveId: {
      propDefinition: [
        sharepoint,
        "driveId",
        (c) => ({
          siteId: c.siteId,
        }),
      ],
      withLabel: true,
    },
    folderId: {
      propDefinition: [
        sharepoint,
        "folderId",
        (c) => ({
          siteId: c.siteId,
          driveId: c.driveId,
        }),
      ],
      description: "The folder to browse. Leave empty to browse the root of the drive.",
      optional: true,
      withLabel: true,
    },
    fileIds: {
      propDefinition: [
        sharepoint,
        "fileIds",
        (c) => ({
          siteId: c.siteId,
          driveId: c.driveId,
          folderId: c.folderId,
        }),
      ],
      label: "Files",
      description: "Select one or more files to download. **Note:** Only files can be downloaded; folders are not supported.",
    },
  },
  methods: filePickerMethods,
  async run({ $ }) {
    // Parse the fileIds (which are JSON strings from the file picker)
    const selections = utils.parseFileOrFolderList(this.fileIds);

    if (selections.length === 0) {
      throw new Error("Please select at least one file");
    }

    const siteId = this.sharepoint.resolveWrappedValue(this.siteId);
    const driveId = this.sharepoint.resolveWrappedValue(this.driveId);

    // Fetch metadata for all selected files with download URLs
    const {
      fileResults,
      errors,
    } = await this.fetchFileMetadata($, selections, siteId, driveId, {
      includeDownloadUrl: true,
    });

    // Process and return results (no folders to handle)
    return this.processResults($, fileResults, errors, [], {
      successVerb: "Retrieved",
      successNoun: "download URL(s)",
    });
  },
};
