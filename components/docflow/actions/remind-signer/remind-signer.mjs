import app from "../../docflow.app.mjs";

export default {
  key: "docflow-remind-signer",
  name: "Remind Signer",
  description: "Record a reminder for a participant who has not acted yet (lands in the audit trail and fires the `process.reminder` webhook; re-send the participant's link yourself). [See the documentation](https://getdocflow.eu/#/api)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    app,
    processId: {
      propDefinition: [
        app,
        "processId",
      ],
    },
    position: {
      propDefinition: [
        app,
        "position",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.remindSigner($, this.processId, this.position);
    $.export("$summary", `Reminded participant ${this.position} on ${this.processId}`);
    return response;
  },
};
