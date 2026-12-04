// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /repos/{r}/collaborators/{user}/permission (admin check)
//       requires: [[repo]]
//     - call: POST /graphql (repository.discussions) (polling fallback, non-admin)
//       requires: [[repo]]
//   option_props: [repoFullname]
//   requires: [[repo]]
//   webhook:
//     create:
//       call: "POST /repos/{r}/hooks (events: discussion event)"
//       requires: [["admin:repo_hook", repo]]
//     delete:
//       call: DELETE /repos/{r}/hooks/{id}
//       requires: [["admin:repo_hook", repo]]
//   confidence: verified
//   notes: "Webhook create and delete worked with only admin:repo_hook and with only repo. The source's admin check (GET /repos/{r}/collaborators/{user}/permission) needs repo: 404 on a private repo and 403 on a public one with only admin:repo_hook, so repo is required either way. Event delivery was not tested. The discussions query returned a discussion with only repo on a private repo, and NOT_FOUND with only write:discussion, none, read:org (the private repo is not visible to them). Discussions had to be enabled on the test repo for this; the setting was restored afterwards. write:discussion alone also failed to create a discussion (INSUFFICIENT_SCOPES), so no tool needs it."
//   docs:
//     - https://docs.github.com/en/graphql/reference/repos
//     - https://docs.github.com/en/rest/repos/webhooks

import common from "../common/common-flex.mjs";
import {
  getSampleTimerEvent, getSampleWebhookEvent,
} from "./common-sample-events.mjs";

export default {
  ...common,
  key: "github-new-discussion",
  name: "New Discussion",
  description: "Emit new event when a discussion is created",
  version: "1.0.16",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getSampleTimerEvent,
    getSampleWebhookEvent,
    getWebhookEvents() {
      return [
        "discussion",
      ];
    },
    shouldEmitWebhookEvent(body) {
      return body?.action === "created";
    },
    getWebhookEventItem(body) {
      return body.discussion;
    },
    getSummary(item) {
      return `New discussion: "${item.title}"`;
    },
    getPollingData(args) {
      return this.github.getDiscussions(args);
    },
    sortByTimestamp(items) {
      return items.sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return dateA - dateB;
      });
    },
    getHttpDocsLink() {
      return "https://docs.github.com/en/webhooks/webhook-events-and-payloads#discussion";
    },
    getTimerDocsLink() {
      return "https://docs.github.com/en/graphql/reference/objects#discussion";
    },
  },
};
