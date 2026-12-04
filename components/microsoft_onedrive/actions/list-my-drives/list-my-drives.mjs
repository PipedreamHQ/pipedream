// # Scopes (INTC-482). App-level scope data is in components/microsoft_onedrive/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /me/drive (404 tolerated)
//       requires: [[Files.Read]]
//     - call: GET /me/drives (paged)
//       requires: [[Files.Read]]
//   requires: [[Files.Read]]
//   confidence: verified
//   notes: On configured scopes this lists only the user's own OneDrive (1 drive on the clean connection; 2 on an account holding Group and Sites scopes).
//   docs:
//     - https://learn.microsoft.com/en-us/graph/api/drive-list
//     - https://learn.microsoft.com/en-us/graph/api/drive-get

import onedrive from "../../microsoft_onedrive.app.mjs";

export default {
  key: "microsoft_onedrive-list-my-drives",
  name: "List My Drives",
  description: "Get the signed-in user's drives. Returns a list of all the drives the user has access to, including the personal OneDrive. [See the documentation](https://learn.microsoft.com/en-us/graph/api/drive-list)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    onedrive,
  },
  async run({ $ }) {
    const drives = await this.onedrive.listMyDrives();

    const count = drives.length;
    $.export(
      "$summary",
      `Successfully retrieved ${count} drive${count === 1
        ? ""
        : "s"}`,
    );

    return drives;
  },
};
