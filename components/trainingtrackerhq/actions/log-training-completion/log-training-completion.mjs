import app from "../../trainingtrackerhq.app.mjs";

export default {
  key: "trainingtrackerhq-log-training-completion",
  name: "Log Training Completion",
  description: "Create an approved training completion record for an employee. [See the documentation](https://trainingtrackerhq.com/integrations/zapier)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    app,
    employeeId: {
      propDefinition: [
        app,
        "employeeId",
      ],
    },
    trainingItemId: {
      propDefinition: [
        app,
        "trainingItemId",
      ],
    },
    completedOn: {
      type: "string",
      label: "Completion Date",
      description: "Date the employee completed the training (YYYY-MM-DD).",
    },
    expiresOn: {
      type: "string",
      label: "Expiry Date",
      description: "Optional explicit expiry date (YYYY-MM-DD). Leave blank to auto-calculate.",
      optional: true,
    },
    provider: {
      type: "string",
      label: "Training Provider",
      description: "Name of the training provider or LMS.",
      optional: true,
    },
    certificateId: {
      type: "string",
      label: "Certificate ID",
      description: "External certificate reference or credential ID.",
      optional: true,
    },
    notes: {
      type: "string",
      label: "Notes",
      description: "Optional audit or completion notes.",
      optional: true,
    },
    requestId: {
      type: "string",
      label: "Idempotency Request ID",
      description: "Optional unique ID to prevent duplicate records on retries.",
      optional: true,
    },
  },
  async run({ $ }) {
    const data = {
      employeeId: this.employeeId,
      trainingItemId: this.trainingItemId,
      completedOn: this.completedOn,
    };
    if (this.expiresOn) {
      data.expiresOn = this.expiresOn;
    }
    if (this.provider) {
      data.provider = this.provider;
    }
    if (this.certificateId) {
      data.certificateId = this.certificateId;
    }
    if (this.notes) {
      data.notes = this.notes;
    }
    if (this.requestId) {
      data.requestId = this.requestId;
    }
    const response = await this.app.logTrainingCompletion({
      $,
      data,
    });
    $.export("$summary", `Logged training completion (${response.data?.id ?? ""})`);
    return response;
  },
};
