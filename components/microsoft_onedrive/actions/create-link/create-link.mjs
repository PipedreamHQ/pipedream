// # Scopes (INTC-482). App-level scope data is in components/microsoft_onedrive/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: POST /me/drive/items/{driveItemId}/createLink
//       requires: [[Files.ReadWrite]]
//   option_props: [fileId]
//   requires: [[Files.ReadWrite]]
//   confidence: verified
//   notes: Returned 403 with only Files.Read, so Files.ReadWrite is the minimum. Always /me/drive, so only the user's own files. The embed type is personal OneDrive only (affects results, not scopes). Tested with view and the organization scope (anonymous on the personal account).
//   docs: ["https://learn.microsoft.com/en-us/graph/api/driveitem-createlink"]

import onedrive from "../../microsoft_onedrive.app.mjs";
import constants from "../../common/constants.mjs";

export default {
  name: "Create Link",
  version: "0.0.5",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  key: "microsoft_onedrive-create-link",
  type: "action",
  description: "Create a sharing link for a DriveItem. [See the documentation](https://docs.microsoft.com/en-us/graph/api/driveitem-createlink?view=graph-rest-1.0&tabs=http)",
  props: {
    onedrive,
    driveItemId: {
      propDefinition: [
        onedrive,
        "fileId",
        () => ({
          excludeFolders: false,
        }),
      ],
      label: "Drive Item ID",
      description: "The ID of the DriveItem to create a sharing link for. **Search for the file/folder by name.**",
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
    const {
      driveItemId,
      type,
      scope,
    } = this;

    const response = await this.onedrive.createLink({
      driveItemId,
      type,
      scope,
    });

    $.export("$summary", `Successfully created a sharing link with id \`${response.id}\`.`);

    return response;
  },
};
