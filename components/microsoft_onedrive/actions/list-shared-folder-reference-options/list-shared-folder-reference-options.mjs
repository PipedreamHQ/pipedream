// # Scopes (INTC-482). App-level scope data is in components/microsoft_onedrive/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /me/drive/sharedWithMe
//       requires: [[Files.Read]]
//   option_props: [sharedFolderReference]
//   requires: [[Files.Read]]
//   confidence: verified
//   notes: Deprecated endpoint. The docs say it stops returning data after November 2026; it still returned data on 2026-12-01, so expect this action to go empty or fail. The docs list Files.Read.All as least privileged, but the call succeeded with only Files.Read (the docs add that some properties may be missing). The references it returns cannot be used without a *.All scope.
//   docs: ["https://learn.microsoft.com/en-us/graph/api/drive-sharedwithme"]

import microsoft_onedrive from "../../microsoft_onedrive.app.mjs";

export default {
  key: "microsoft_onedrive-list-shared-folder-reference-options",
  name: "List Shared Folder Reference Options",
  description: "Retrieves available options for the Shared Folder Reference field.",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    microsoft_onedrive,
  },
  async run({ $ }) {
    const options = await microsoft_onedrive.propDefinitions.sharedFolderReference.options
      .call(this.microsoft_onedrive);
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
