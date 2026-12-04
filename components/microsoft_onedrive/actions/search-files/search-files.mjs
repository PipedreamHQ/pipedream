// # Scopes (INTC-482). App-level scope data is in components/microsoft_onedrive/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET {/me/drive | /drives/{drive}}/root/search(q='{q}')
//       requires: [[Files.Read]]
//   option_props: [drive]
//   requires: [[Files.Read]]
//   conditions:
//     - when: drive is a drive the user does not own (for example one from sharedWithMe; /drives/{drive}/root/search)
//       requires: [[Files.Read.All]]
//       confidence: verified
//       notes: The search docs list Files.Read for every drive, but a search on a shared drive returned 403 with only Files.Read or only Files.ReadWrite, and succeeded with only Files.Read.All (finding 2).
//   confidence: verified
//   notes: Search can return items shared with the user (they carry a remoteItem facet).
//   docs: ["https://learn.microsoft.com/en-us/graph/api/driveitem-search"]

import httpRequest from "../../common/httpRequest.mjs";
import onedrive from "../../microsoft_onedrive.app.mjs";

export default {
  key: "microsoft_onedrive-search-files",
  name: "Search Files",
  description: "Search for files and folders in Microsoft OneDrive. [See the documentation](https://learn.microsoft.com/en-us/graph/api/driveitem-search)",
  version: "0.1.1",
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
      description: "The drive to search. Defaults to the connected account's personal OneDrive. To search a different drive, pass that drive's ID here (you can get it from the **List My Drives** action).",
    },
    q: {
      type: "string",
      label: "Search Query",
      description: "The query text used to search for items. Values may be matched across several fields including filename, metadata, and file content",
    },
    excludeFolders: {
      propDefinition: [
        onedrive,
        "excludeFolders",
      ],
    },
  },
  methods: {
    httpRequest,
  },
  async run({ $ }) {
    const drivePath = this.onedrive._getDrivePath(this.drive);

    const escapedQ = this.q.replace(/'/g, "''");
    const encodedQ = encodeURIComponent(escapedQ);

    const response = await this.httpRequest({
      url: `${drivePath}/root/search(q='${encodedQ}')`,
      useSharedDrive: true,
    });

    let values = response.value;

    if (this.excludeFolders) {
      values = values.filter(({ folder }) => !folder);
    }

    const plural = values.length === 1
      ? ""
      : "s";

    const type = this.excludeFolders
      ? `file${plural}`
      : `file${plural} and/or folder${plural}`;

    const scope = this.drive
      ? `drive ${this.drive}`
      : "your personal OneDrive";

    $.export("$summary", `Found ${values.length} matching ${type} in ${scope}`);

    return values;
  },
};
