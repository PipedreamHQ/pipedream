import app from "../../google_bigquery_oauth.app.mjs";

export default {
  key: "google_bigquery_oauth-cancel-job",
  name: "Cancel Job",
  description: "Requests cancellation of a running BigQuery job, such as a long-running query started by **Execute SQL Query**."
    + " Cancellation is asynchronous: the response returns immediately with the job's current state, so use **Get Job** afterwards to confirm that `status.state` is `DONE`."
    + " A cancelled job may still incur costs for work already done."
    + " [See the documentation](https://cloud.google.com/bigquery/docs/reference/rest/v2/jobs/cancel)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    app,
    projectId: {
      propDefinition: [
        app,
        "projectId",
      ],
      description: "The ID of the project that ran the job, e.g. `my-project-123456`. Use the same project passed to **Execute SQL Query**.",
    },
    jobId: {
      propDefinition: [
        app,
        "jobId",
      ],
    },
    location: {
      propDefinition: [
        app,
        "location",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.cancelJob({
      $,
      projectId: this.projectId,
      jobId: this.jobId,
      params: {
        location: this.location,
      },
    });

    $.export("$summary", `Requested cancellation of job ${this.jobId} (state: ${response.job?.status?.state})`);

    return response;
  },
};
