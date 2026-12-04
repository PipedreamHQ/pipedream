// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /repos/{r}/collaborators/{user}/permission (admin check)
//       requires: [[repo]]
//     - call: GET /repos/{r}/comments (polling fallback, non-admin)
//       requires: [[repo]]
//   option_props: [repoFullname]
//   requires: [[repo]]
//   webhook:
//     create:
//       call: "POST /repos/{r}/hooks (events: commit_comment event)"
//       requires: [["admin:repo_hook", repo]]
//     delete:
//       call: DELETE /repos/{r}/hooks/{id}
//       requires: [["admin:repo_hook", repo]]
//   confidence: verified
//   notes: "Webhook create and delete worked with only admin:repo_hook and with only repo. The source's admin check (GET /repos/{r}/collaborators/{user}/permission) needs repo: 404 on a private repo and 403 on a public one with only admin:repo_hook, so repo is required either way. Event delivery was not tested. "
//   docs:
//     - https://docs.github.com/en/rest/commits/comments
//     - https://docs.github.com/en/rest/repos/webhooks

import common from "../common/common-flex.mjs";
import {
  getSampleTimerEvent, getSampleWebhookEvent,
} from "./common-sample-events.mjs";

export default {
  ...common,
  key: "github-new-commit-comment",
  name: "New Commit Comment",
  description: "Emit new event when a commit comment is created",
  version: "1.0.16",
  type: "source",
  dedupe: "unique",
  props: {
    eventTypeInfo: {
      type: "alert",
      alertType: "info",
      content: "**Note:** commit comments are not the same as pull request comments. [See the GitHub documentation](https://docs.github.com/en/rest/guides/working-with-comments?apiVersion=2022-11-28) for more information.",
    },
    ...common.props,
  },
  methods: {
    ...common.methods,
    getSampleTimerEvent,
    getSampleWebhookEvent,
    getWebhookEvents() {
      return [
        "commit_comment",
      ];
    },
    shouldEmitWebhookEvent(body) {
      return body?.action === "created";
    },
    getWebhookEventItem(body) {
      return body.comment;
    },
    getSummary(item) {
      return `New comment (${item.id})`;
    },
    getPollingData(args) {
      return this.github.getRepositoryLatestCommitComments(args);
    },
    getHttpDocsLink() {
      return "https://docs.github.com/en/webhooks/webhook-events-and-payloads#commit_comment";
    },
    getTimerDocsLink() {
      return "https://docs.github.com/en/rest/commits/comments?apiVersion=2022-11-28#list-commit-comments-for-a-repository";
    },
  },
};
