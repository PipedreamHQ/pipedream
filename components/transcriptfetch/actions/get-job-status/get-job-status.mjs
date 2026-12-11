import app from "../../transcriptfetch.app.mjs";

export default {
  key: "transcriptfetch-get-job-status",
  name: "Get Job Status",
  description: "Reads an AI transcription job started by **Get Transcript**. Returns the status (`processing`, `completed` or `failed`) and, once completed, the transcript. Polling a job is free. [See the documentation](https://transcriptfetch.com/docs/jobs/status)",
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
    jobId: {
      propDefinition: [
        app,
        "jobId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.getJob({
      $,
      jobId: this.jobId,
    });
    $.export("$summary", `Job ${this.jobId} is ${response?.status ?? "read"}`);
    return response;
  },
};
