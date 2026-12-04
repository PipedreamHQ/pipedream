// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /repos/{r}/collaborators/{user}/permission (admin check)
//       requires: [[repo]]
//     - call: GET /repos/{r}/pulls (polling fallback, non-admin)
//       requires: [[repo]]
//   option_props: [repoFullname]
//   requires: [[repo]]
//   webhook:
//     create:
//       call: "POST /repos/{r}/hooks (events: pull_request event)"
//       requires: [["admin:repo_hook", repo]]
//     delete:
//       call: DELETE /repos/{r}/hooks/{id}
//       requires: [["admin:repo_hook", repo]]
//   confidence: verified
//   notes: "Webhook create and delete worked with only admin:repo_hook and with only repo. The source's admin check (GET /repos/{r}/collaborators/{user}/permission) needs repo: 404 on a private repo and 403 on a public one with only admin:repo_hook, so repo is required either way. Event delivery was not tested. "
//   docs:
//     - https://docs.github.com/en/rest/pulls/pulls
//     - https://docs.github.com/en/rest/repos/webhooks

import common from "../common/common-flex-new-or-updated.mjs";
import constants from "../common/constants.mjs";
import {
  getSampleTimerEvent, getSampleWebhookEvent,
} from "./common-sample-events.mjs";

export default {
  ...common,
  key: "github-new-or-updated-pull-request",
  name: "New or Updated Pull Request",
  description: "Emit new event when a pull request is opened or updated",
  version: "1.2.13",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getHttpAdditionalProps() {
      return {
        eventTypes: {
          type: "string[]",
          label: "Filter Event Types",
          optional: true,
          description: "Specify the type(s) of activity that should emit events. By default, events will be emitted for all activity.",
          options: constants.EVENT_TYPES_PULL_REQUEST,
        },
      };
    },
    getSampleTimerEvent,
    getSampleWebhookEvent,
    getWebhookEvents() {
      return [
        "pull_request",
      ];
    },
    getBodyItem(body) {
      return body.pull_request;
    },
    getSummary(action, item) {
      return `PR ${action}: "${item.title}"`;
    },
    getPollingData({
      repoFullname, sort,
    }) {
      return this.github.getRepositoryLatestPullRequests({
        repoFullname,
        sort,
      });
    },
    getHttpDocsLink() {
      return "https://docs.github.com/en/webhooks/webhook-events-and-payloads#pull_request";
    },
    getTimerDocsLink() {
      return "https://docs.github.com/en/rest/pulls/pulls?apiVersion=2022-11-28";
    },
  },
};
