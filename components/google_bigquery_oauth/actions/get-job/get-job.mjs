import app from "../../google_bigquery_oauth.app.mjs";

export default {
  key: "google_bigquery_oauth-get-job",
  name: "Get Job",
  description: "Gets the state and statistics of a BigQuery job, including its error if it failed."
    + " Use this to check whether a long-running query is done before calling **Get Query Results**, or to confirm that **Cancel Job** took effect."
    + " `status.state` is one of `PENDING`, `RUNNING` or `DONE`. A `DONE` job succeeded unless `status.errorResult` is present."
    + " Job information is kept for six months, and only the user who ran the job (or a project owner) can read it."
    + " [See the documentation](https://cloud.google.com/bigquery/docs/reference/rest/v2/jobs/get)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
    const response = await this.app.getJob({
      $,
      projectId: this.projectId,
      jobId: this.jobId,
      params: {
        location: this.location,
      },
    });

    const {
      state, errorResult,
    } = response.status ?? {};

    $.export("$summary", errorResult
      ? `Job ${this.jobId} is ${state} and failed: ${errorResult.message}`
      : `Job ${this.jobId} is ${state}`);

    return response;
  },
};
