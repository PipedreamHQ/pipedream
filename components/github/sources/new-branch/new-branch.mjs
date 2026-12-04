// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /repos/{r}/collaborators/{user}/permission (admin check)
//       requires: [[repo]]
//     - call: GET /repos/{r}/branches (polling fallback, non-admin)
//       requires: [[repo]]
//   option_props: [repoFullname]
//   requires: [[repo]]
//   webhook:
//     create:
//       call: "POST /repos/{r}/hooks (events: create event)"
//       requires: [["admin:repo_hook", repo]]
//     delete:
//       call: DELETE /repos/{r}/hooks/{id}
//       requires: [["admin:repo_hook", repo]]
//   confidence: verified
//   notes: "Webhook create and delete worked with only admin:repo_hook and with only repo. The source's admin check (GET /repos/{r}/collaborators/{user}/permission) needs repo: 404 on a private repo and 403 on a public one with only admin:repo_hook, so repo is required either way. Event delivery was not tested. "
//   docs:
//     - https://docs.github.com/en/rest/branches/branches
//     - https://docs.github.com/en/rest/repos/webhooks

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
