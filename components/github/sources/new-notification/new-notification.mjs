// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/github/scopes.yaml.
// scopes:
//   calls:
//     - call: GET /notifications (timer)
//       requires: [[notifications, repo]]
//   requires: [[notifications, repo]]
//   confidence: verified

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
