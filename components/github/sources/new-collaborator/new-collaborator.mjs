// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /repos/{r}/collaborators/{user}/permission (admin check)
//       requires: [[repo]]
//     - call: GET /repos/{r}/collaborators (polling fallback, non-admin)
//       requires: [[repo]]
//   option_props: [repoFullname]
//   requires: [[repo]]
//   webhook:
//     create:
//       call: "POST /repos/{r}/hooks (events: member event)"
//       requires: [["admin:repo_hook", repo]]
//     delete:
//       call: DELETE /repos/{r}/hooks/{id}
//       requires: [["admin:repo_hook", repo]]
//   confidence: verified
//   notes: "Webhook create and delete worked with only admin:repo_hook and with only repo. The source's admin check (GET /repos/{r}/collaborators/{user}/permission) needs repo: 404 on a private repo and 403 on a public one with only admin:repo_hook, so repo is required either way. Event delivery was not tested. Polling also needs push access to the repo (see list-repository-collaborators)."
//   docs:
//     - https://docs.github.com/en/rest/collaborators/collaborators
//     - https://docs.github.com/en/rest/repos/webhooks

import common from "../common/common-flex.mjs";
import {
  getSampleTimerEvent, getSampleWebhookEvent,
} from "./common-sample-events.mjs";

export default {
  ...common,
  key: "github-new-collaborator",
  name: "New Collaborator",
  description: "Emit new event when a collaborator is added",
  version: "1.0.16",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getSampleTimerEvent,
    getSampleWebhookEvent,
    getWebhookEvents() {
      return [
        "member",
      ];
    },
    shouldEmitWebhookEvent(body) {
      return body?.action === "added";
    },
    getWebhookEventItem(body) {
      return body.member;
    },
    getSummary(item) {
      return `New collaborator: ${item.login}`;
    },
    getPollingData(args) {
      return this.github.getRepositoryLatestCollaborators(args);
    },
    getHttpDocsLink() {
      return "https://docs.github.com/en/webhooks/webhook-events-and-payloads#member";
    },
    getTimerDocsLink() {
      return "https://docs.github.com/en/rest/collaborators/collaborators?apiVersion=2022-11-28#list-repository-collaborators";
    },
  },
};
