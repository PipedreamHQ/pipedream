import app from "../../trainingtrackerhq.app.mjs";

export default {
  key: "trainingtrackerhq-log-training-completion",
  name: "Log Training Completion",
  description: "Create an approved training completion record for an active employee. Use **Find Employee** to look up `employeeId` and **List Training Programs** to look up `trainingItemId`. [See the documentation](https://trainingtrackerhq.com/integrations/zapier)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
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
      description: "Date the employee completed the training in `YYYY-MM-DD` format. Example: `2026-12-01`.",
    },
    expiresOn: {
      type: "string",
      label: "Expiry Date",
      description: "Optional explicit expiry date in `YYYY-MM-DD` format, on or after `completedOn`. Leave blank to auto-calculate from the training item's validity period. Example: `2027-12-01`.",
      optional: true,
    },
    provider: {
      type: "string",
      label: "Training Provider",
      description: "Name of the external training provider or issuing organization. Example: `Acme Training`.",
      optional: true,
    },
    certificateId: {
      type: "string",
      label: "Certificate ID",
      description: "External certificate reference or credential ID. Example: `CERT-2026-0412`.",
      optional: true,
    },
    notes: {
      type: "string",
      label: "Notes",
      description: "Optional audit or completion notes stored on the record. Example: `Annual safety refresher completed on site`.",
      optional: true,
    },
    requestId: {
      type: "string",
      label: "Idempotency Request ID",
      description: "Optional caller-generated unique ID (`1` to `128` characters) to prevent duplicate records; callers must reuse the exact same `requestId` value on retries. Example: `zap-run-20261201-001`.",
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
