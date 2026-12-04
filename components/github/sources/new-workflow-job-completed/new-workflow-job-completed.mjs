// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /repos/{r}/collaborators/{user}/permission (admin check)
//       requires: [[repo]]
//   option_props: [repoFullname]
//   requires: [[repo]]
//   webhook:
//     create:
//       call: "POST /repos/{r}/hooks (events: workflow_job)"
//       requires: [["admin:repo_hook", repo]]
//     delete:
//       call: DELETE /repos/{r}/hooks/{id}
//       requires: [["admin:repo_hook", repo]]
//   confidence: verified
//   notes: "Webhook create and delete worked with only admin:repo_hook and with only repo. The source's admin check (GET /repos/{r}/collaborators/{user}/permission) needs repo: 404 on a private repo and 403 on a public one with only admin:repo_hook, so repo is required either way. Event delivery was not tested. "
//   docs: ["https://docs.github.com/en/rest/repos/webhooks"]

import common from "../common/common-webhook.mjs";
import { getRelevantHeaders } from "../common/utils.mjs";

export default {
  ...common,
  key: "github-new-workflow-job-completed",
  name: "New Workflow Job Completed (Instant)",
  description: "Emit new event when a job in a workflow is completed, regardless of whether the job was successful or unsuccessful.",
  type: "source",
  version: "0.0.10",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getWebhookEvents() {
      return [
        "workflow_job",
      ];
    },
  },
  async run(event) {
    const {
      headers,
      body,
    } = event;

    // skip initial response from GitHub or not completed
    if (body?.zen || body?.action != "completed") {
      return;
    }

    this.$emit({
      ...getRelevantHeaders(headers),
      ...body,
    }, {
      id: headers["x-github-delivery"],
      summary: "New workflow job completed.",
      ts: new Date(),
    });
  },
  async activate() {
    const isAdmin = await this.checkAdminPermission();
    if (!isAdmin) {
      throw new Error("Webhooks are only supported on repos where you have admin access.");
    }
    await this.createWebhook();
  },
};
