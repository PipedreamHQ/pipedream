// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/github/scopes.yaml.
// scopes:
//   calls:
//     - call: GET /repos/{r}/collaborators/{user}/permission (admin check)
//       requires: [[repo]]
//     - call: GET /repos/{r}/branches (polling fallback, non-admin)
//       requires: [[repo]]
//     - call: "POST /repos/{r}/hooks (events: create event) (webhook create)"
//       requires: [["admin:repo_hook", repo]]
//     - call: DELETE /repos/{r}/hooks/{id} (webhook delete)
//       requires: [["admin:repo_hook", repo]]
//   option_props: [repoFullname]
//   requires: [[repo], ["admin:repo_hook", repo]]
//   confidence: verified

import common from "../common/common-flex.mjs";
import {
  getSampleTimerEvent, getSampleWebhookEvent,
} from "./common-sample-events.mjs";

export default {
  ...common,
  key: "github-new-branch",
  name: "New Branch Created",
  description: "Emit new event when a branch is created.",
  version: "1.0.16",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getSampleTimerEvent,
    getSampleWebhookEvent,
    getWebhookEvents() {
      return [
        "create",
      ];
    },
    shouldEmitWebhookEvent(body) {
      return body?.ref_type === "branch";
    },
    getId(item) {
      return item.ref ?? item.name;
    },
    getSummary(item) {
      return `New branch: ${this.getId(item)}`;
    },
    getPollingData(args) {
      return this.github.getBranches(args);
    },
    getHttpDocsLink() {
      return "https://docs.github.com/en/webhooks/webhook-events-and-payloads#create";
    },
    getTimerDocsLink() {
      return "https://docs.github.com/en/rest/branches/branches?apiVersion=2022-11-28#list-branches";
    },
  },
};
