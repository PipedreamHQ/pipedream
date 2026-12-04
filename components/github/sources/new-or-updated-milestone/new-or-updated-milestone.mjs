// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /repos/{r}/collaborators/{user}/permission (admin check)
//       requires: [[repo]]
//     - call: GET /repos/{r}/milestones (polling fallback, non-admin)
//       requires: [[repo]]
//   option_props: [repoFullname]
//   requires: [[repo]]
//   webhook:
//     create:
//       call: "POST /repos/{r}/hooks (events: milestone event)"
//       requires: [["admin:repo_hook", repo]]
//     delete:
//       call: DELETE /repos/{r}/hooks/{id}
//       requires: [["admin:repo_hook", repo]]
//   confidence: verified
//   notes: "Webhook create and delete worked with only admin:repo_hook and with only repo. The source's admin check (GET /repos/{r}/collaborators/{user}/permission) needs repo: 404 on a private repo and 403 on a public one with only admin:repo_hook, so repo is required either way. Event delivery was not tested. "
//   docs:
//     - https://docs.github.com/en/rest/issues/milestones
//     - https://docs.github.com/en/rest/repos/webhooks

import common from "../common/common-flex-new-or-updated.mjs";
import constants from "../common/constants.mjs";
import {
  getSampleTimerEvent, getSampleWebhookEvent,
} from "./common-sample-events.mjs";

export default {
  ...common,
  key: "github-new-or-updated-milestone",
  name: "New or Updated Milestone",
  description: "Emit new event when a milestone is created or updated",
  version: "1.1.13",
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
          options: constants.EVENT_TYPES_MILESTONES,
        },
      };
    },
    getSampleTimerEvent,
    getSampleWebhookEvent,
    getWebhookEvents() {
      return [
        "milestone",
      ];
    },
    getBodyItem(body) {
      return body.milestone;
    },
    getSummary(action, item) {
      return `Milestone ${action}: "${item.title}"`;
    },
    getPollingData({ repoFullname }) {
      return this.github.getRepositoryMilestones({
        repoFullname,
      });
    },
    getHttpDocsLink() {
      return "https://docs.github.com/en/webhooks/webhook-events-and-payloads#milestone";
    },
    getTimerDocsLink() {
      return "https://docs.github.com/en/rest/issues/milestones?apiVersion=2022-11-28#list-milestones";
    },
  },
};
