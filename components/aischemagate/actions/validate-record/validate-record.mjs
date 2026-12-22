import { ConfigurationError } from "@pipedream/platform";
import aischemagate from "../../aischemagate.app.mjs";
import {
  parseRecord,
  shapeValidateRecordResult,
} from "../../common/utils.mjs";

export default {
  key: "aischemagate-validate-record",
  name: "Validate Record",
  description: "Validate and ingest a JSON record against an AISchemaGate contract. [See the documentation](https://api.datacontractgate.com)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    aischemagate,
    contractId: {
      propDefinition: [
        aischemagate,
        "contractId",
      ],
    },
    record: {
      type: "any",
      label: "Record",
      description: "JSON record object or JSON string to validate and ingest.",
    },
    contractVersion: {
      propDefinition: [
        aischemagate,
        "contractVersion",
      ],
    },
    dryRun: {
      propDefinition: [
        aischemagate,
        "dryRun",
      ],
    },
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "Optional idempotency key forwarded as the `Idempotency-Key` header.",
      optional: true,
    },
    haltOnFailure: {
      type: "boolean",
      label: "Halt on Failure",
      description: "Throw an error when validation fails so the workflow stops.",
      optional: true,
      default: false,
    },
  },
  async run({ $ }) {
    const parsed = parseRecord(this.record);
    if (!parsed.ok) {
      throw new ConfigurationError(parsed.error);
    }

    const {
      status,
      body,
    } = await this.aischemagate.validateRecord({
      $,
      contractId: this.contractId,
      data: parsed.value,
      dryRun: this.dryRun,
      contractVersion: this.contractVersion,
      idempotencyKey: this.idempotencyKey,
    });

    const result = shapeValidateRecordResult({
      status,
      body,
      parsed: parsed.value,
      dryRun: this.dryRun,
    });

    $.export(
      "$summary",
      result.passed
        ? `Record passed contract ${this.contractId}`
        : `Record failed contract ${this.contractId} (${result.violation_count} violations)`,
    );

    if (!result.passed && this.haltOnFailure) {
      throw new Error(result.violations_summary);
    }

    return result;
  },
};
