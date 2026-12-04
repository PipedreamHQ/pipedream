// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/github/scopes.yaml.
// scopes:
//   calls:
//     - call: GET /repos/{r}/collaborators/{user}/permission (admin check)
//       requires: [[repo]]
//     - call: GET /repos/{r}/issues/comments (polling fallback, non-admin)
//       requires: [[repo]]
//     - call: "POST /repos/{r}/hooks (events: issue_comment event) (webhook create)"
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
  key: "github-new-issue-comment",
  name: "New Issue Comment",
  description: "Emit new event when a new comment is added to an issue or pull request",
  version: "0.0.8",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getSampleWebhookEvent,
    getSampleTimerEvent,
    getWebhookEvents() {
      return [
        "issue_comment",
      ];
    },
    shouldEmitWebhookEvent(body) {
      return body?.action === "created";
    },
    getWebhookEventItem(body) {
      return body.comment;
    },
    getSummary(item) {
      return `New comment: ${this.getId(item)}`;
    },
    async getPollingData({ repoFullname }) {
      const { data } = await this.github._client().request(`GET /repos/${repoFullname}/issues/comments`, {
        sort: "created",
        direction: "desc",
      });
      return data;
    },
    getHttpDocsLink() {
      return "https://docs.github.com/en/webhooks/webhook-events-and-payloads#issue_comment";
    },
    getTimerDocsLink() {
      return "https://docs.github.com/en/rest/issues/comments?apiVersion=2022-11-28#list-issue-comments-for-a-repository";
    },
  },
};
