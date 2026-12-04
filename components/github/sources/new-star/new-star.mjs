// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/github/scopes.yaml.
// scopes:
//   calls:
//     - call: GET /repos/{r}/collaborators/{user}/permission (admin check)
//       requires: [[repo]]
//     - call: GET /repos/{r}/stargazers (polling fallback, non-admin)
//       requires: [[repo]]
//     - call: "POST /repos/{r}/hooks (events: star event) (webhook create)"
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
  key: "github-new-star",
  name: "New Stars",
  description: "Emit new event when a repository is starred",
  version: "1.0.16",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getSampleTimerEvent,
    getSampleWebhookEvent,
    getWebhookEvents() {
      return [
        "star",
      ];
    },
    shouldEmitWebhookEvent(body) {
      return body?.action === "created";
    },
    getId({
      id, sender,
    }) {
      return sender?.id ?? id;
    },
    getSummary({
      login, sender,
    }) {
      return `New star by: ${sender?.login ?? login}`;
    },
    getPollingData(args) {
      return this.github.getRepositoryStargazers({
        ...args,
        per_page: 100,
      });
    },
    getHttpDocsLink() {
      return "https://docs.github.com/en/webhooks/webhook-events-and-payloads#star";
    },
    getTimerDocsLink() {
      return "https://docs.github.com/en/rest/activity/starring?apiVersion=2022-11-28#list-stargazers";
    },
  },
};
