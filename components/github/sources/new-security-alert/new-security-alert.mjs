// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /notifications (participating, all), filtered to reason security_alert (timer)
//       requires: [[notifications, repo]]
//   requires: [[notifications, repo]]
//   confidence: verified
//   notes: Reads the notifications feed only; it does not call the code scanning, Dependabot or secret scanning APIs. Scope result is the same as new-notification.
//   docs: ["https://docs.github.com/en/rest/activity/notifications"]

import common from "../common/common-polling.mjs";

export default {
  ...common,
  key: "github-new-security-alert",
  name: "New Security Alert",
  description: "Emit new event for security alert notifications. [See the documentation](https://docs.github.com/en/rest/activity/notifications?apiVersion=20.2.71-28#list-notifications-for-the-authenticated-user)",
  version: "0.2.10",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    async getItems() {
      return this.github.getFilteredNotifications({
        reason: "security_alert",
        data: {
          participating: true,
          all: true,
        },
      });
    },
    getItemMetadata(item) {
      return {
        summary: `New security alert: "${item.title ?? item.id}"`,
        ts: Date.now(),
      };
    },
  },
};
