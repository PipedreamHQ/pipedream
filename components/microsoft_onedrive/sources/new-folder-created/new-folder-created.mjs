// # Scopes (INTC-482). App-level scope data is in components/microsoft_onedrive/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET {/me/drive | /drives/{drive}}/root|items/{folder}/delta (deploy, activate, and each webhook hit)
//       requires: [[Files.Read]]
//   option_props: [drive, folder]
//   requires: [[Files.Read]]
//   conditions:
//     - when: drive is a drive the user does not own (delta on /drives/{drive}/..., and a subscription on /drives/{drive}/root)
//       requires: [[Files.Read.All]]
//       confidence: verified
//       notes: The driveitem-delta docs list Files.Read for every drive, but delta on a shared drive returned 403 with only Files.Read or only Files.ReadWrite, and delta plus a subscription on the shared drive's root succeeded with only Files.Read.All (finding 2). Renew and delete on that shared-drive subscription were not run separately (the subscription was deleted straight after creating it).
//   webhook:
//     create:
//       call: POST /subscriptions (resource {/me/drive | /drives/{drive}}/root)
//       requires: [[Files.Read]]
//     renew:
//       call: PATCH /subscriptions/{id}
//       requires: [[Files.Read]]
//     delete:
//       call: DELETE /subscriptions/{id}
//       requires: [[Files.Read]]
//   confidence: verified
//   notes: Same webhook result as new-file-created (finding 1).
//   docs:
//     - https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions
//     - https://learn.microsoft.com/en-us/graph/api/subscription-update
//     - https://learn.microsoft.com/en-us/graph/api/subscription-delete
//     - https://learn.microsoft.com/en-us/graph/api/driveitem-delta

import base from "../common/base.mjs";
import onedrive from "../../microsoft_onedrive.app.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...base,
  type: "source",
  key: "microsoft_onedrive-new-folder-created",
  name: "New Folder Created (Instant)",
  description: "Emit new event when a new folder is created in a OneDrive drive",
  version: "0.0.2",
  dedupe: "unique",
  props: {
    ...base.props,
    drive: {
      propDefinition: [
        onedrive,
        "drive",
      ],
      description: "The drive to monitor for new folders. If not specified, the personal OneDrive will be monitored.",
      optional: true,
    },
    folder: {
      propDefinition: [
        onedrive,
        "folder",
        ({ drive }) => ({
          driveId: drive,
        }),
      ],
      optional: true,
    },
  },
  methods: {
    ...base.methods,
    getDeltaLinkParams() {
      const params = {};
      if (this.drive) {
        params.driveId = this.drive;
      }
      if (this.folder) {
        params.folderId = this.folder;
      }
      return params;
    },
    isItemRelevant(driveItem) {
      return !!(driveItem.folder);
    },
  },
  sampleEmit,
};
