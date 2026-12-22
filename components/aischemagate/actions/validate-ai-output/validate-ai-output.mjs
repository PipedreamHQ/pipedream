import { ConfigurationError } from "@pipedream/platform";
import aischemagate from "../../aischemagate.app.mjs";
import {
  parseAiOutput,
  shapeValidateOutputResult,
} from "../../common/utils.mjs";

export default {
  key: "aischemagate-validate-ai-output",
  name: "Validate AI Output",
  description: "Validate LLM JSON output against an AISchemaGate contract. [See the documentation](https://api.datacontractgate.com)",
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
    aiOutput: {
      type: "any",
      label: "AI Output",
      description: "Raw LLM text, markdown-fenced JSON, or a JSON object/array to validate.",
    },
    disposition: {
      type: "string",
      label: "Disposition",
      description: "How to treat a failed validation: `fail`, `block`, or `tag`.",
      options: [
        "fail",
        "block",
        "tag",
      ],
      default: "fail",
      optional: true,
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
    haltOnFailure: {
      type: "boolean",
      label: "Halt on Failure",
      description: "Throw an error when validation fails so the workflow stops.",
      optional: true,
      default: false,
    },
  },
  async run({ $ }) {
    const parsed = parseAiOutput(this.aiOutput);
    if (!parsed.ok) {
      throw new ConfigurationError(parsed.error);
    }

    const {
      status,
      body,
    } = await this.aischemagate.validateAiOutput({
      $,
      contractId: this.contractId,
      data: parsed.value,
      disposition: this.disposition,
      dryRun: this.dryRun,
      contractVersion: this.contractVersion,
    });

    const result = shapeValidateOutputResult({
      status,
      body,
      parsed: parsed.value,
      disposition: this.disposition || "fail",
      dryRun: this.dryRun,
    });

    $.export(
      "$summary",
      result.passed
        ? `AI output passed contract ${this.contractId}`
        : `AI output failed contract ${this.contractId} (${result.violation_count} violations)`,
    );

    if (!result.passed && this.haltOnFailure) {
      throw new Error(result.violations_summary);
    }

    return result;
  },
};
