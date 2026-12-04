// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/github/scopes.yaml.
// scopes:
//   calls:
//     - call: GET /repos/{r}/collaborators/{user}/permission (admin check)
//       requires: [[repo]]
//     - call: "POST /repos/{r}/hooks (events: workflow_job) (webhook create)"
//       requires: [["admin:repo_hook", repo]]
//     - call: DELETE /repos/{r}/hooks/{id} (webhook delete)
//       requires: [["admin:repo_hook", repo]]
//   option_props: [repoFullname]
//   requires: [[repo], ["admin:repo_hook", repo]]
//   confidence: verified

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
