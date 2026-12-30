import tinyfish from "../../tinyfish.app.mjs";

export default {
  key: "tinyfish-get-run",
  name: "Get Run",
  description: "Get the status and result of a TinyFish Web Agent run by its ID."
    + " The status is one of `PENDING`, `RUNNING`, `COMPLETED`, `FAILED` or `CANCELLED`; the extracted data is in `result` when the run is `COMPLETED`."
    + " Runs can take from seconds to several minutes, so call this again while the status is `PENDING` or `RUNNING`."
    + " [See the documentation](https://docs.tinyfish.ai/tinyagent/api/runs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    tinyfish,
    runId: {
      propDefinition: [
        tinyfish,
        "runId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.tinyfish.getRun({
      $,
      runId: this.runId,
    });
    $.export("$summary", `Run ${this.runId} is ${response?.status ?? "unknown"}`);
    return response;
  },
};
