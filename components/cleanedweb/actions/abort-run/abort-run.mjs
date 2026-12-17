import cleanedweb from "../../cleanedweb.app.mjs";

export default {
  key: "cleanedweb-abort-run",
  name: "Abort Run",
  description: "Stop a run. Records it committed so far stay readable with **Get Run Items**. [See the documentation](https://cleanedweb.com/docs/run-api/#read-and-control-a-run)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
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
    const run = await this.cleanedweb.abortRun({
      $,
      runId: this.runId,
    });
    $.export("$summary", `Run ${this.runId} is ${run.status}`);
    return run;
  },
};
