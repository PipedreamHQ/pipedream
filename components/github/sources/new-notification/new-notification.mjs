// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /notifications (timer)
//       requires: [[notifications, repo]]
//   requires: [[notifications, repo]]
//   confidence: verified
//   notes: /notifications returned 200 with only notifications and with only repo, and 403 "Missing the 'notifications' scope" with the others. The notifications docs say classic personal access tokens only; it worked for OAuth tokens.
//   docs: ["https://docs.github.com/en/rest/activity/notifications"]

import common from "../common/common-polling.mjs";

export default {
  ...common,
  key: "github-new-notification",
  name: "New Notification",
  description: "Emit new event when the authenticated user receives a new notification. [See the documentation](https://docs.github.com/en/rest/activity/notifications?apiVersion=20.2.71-28#list-notifications-for-the-authenticated-user)",
  version: "0.2.10",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    async getItems() {
      return this.github.getFilteredNotifications({
        data: {
          participating: true,
          all: true,
        },
      });
    },
    getItemMetadata(item) {
      return {
        summary: `New notification: ${item.id}`,
        ts: Date.parse(item.created_at),
      };
    },
  },
};
