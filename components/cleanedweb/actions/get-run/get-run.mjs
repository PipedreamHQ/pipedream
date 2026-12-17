import cleanedweb from "../../cleanedweb.app.mjs";

export default {
  key: "cleanedweb-get-run",
  name: "Get Run",
  description: "Get a run's state without its records: status, stop reason, progress and units charged. [See the documentation](https://cleanedweb.com/docs/run-api/#read-and-control-a-run)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    cleanedweb,
    runId: {
      propDefinition: [
        cleanedweb,
        "runId",
      ],
    },
  },
  async run({ $ }) {
    const run = await this.cleanedweb.getRun({
      $,
      runId: this.runId,
    });
    $.export("$summary", `Run ${this.runId} is ${run.status}`);
    return run;
  },
};
