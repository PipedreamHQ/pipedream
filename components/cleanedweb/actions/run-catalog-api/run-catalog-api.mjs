import { randomUUID } from "crypto";
import { ConfigurationError } from "@pipedream/platform";
import cleanedweb from "../../cleanedweb.app.mjs";
import { parseInput } from "../../common/utils.mjs";

const KEY_PATTERN = /^[A-Za-z0-9._:-]{1,200}$/;

export default {
  key: "cleanedweb-run-catalog-api",
  name: "Run Catalog API",
  description: "Run a catalog API and get its records. Charged per record delivered from your workspace's credits; a run that returns no records costs nothing. A run that outlasts the wait returns its `run_id`, to read later with **Get Run Items** or **Get Run**. [See the documentation](https://cleanedweb.com/docs/run-catalog-api/)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    cleanedweb,
    apiId: {
      propDefinition: [
        cleanedweb,
        "apiId",
      ],
    },
    endpointId: {
      propDefinition: [
        cleanedweb,
        "endpointId",
        (c) => ({
          apiId: c.apiId,
        }),
      ],
    },
    input: {
      type: "object",
      label: "Input",
      description: "The API's inputs, as **Get API Contract** lists them, such as `{\"query\": \"laptop\"}`. Send every input its `input_schema.required` names; leave empty when none are required. Values typed here stay text unless the contract declares a number, boolean, array or object for that input.",
      optional: true,
    },
    maxItems: {
      type: "integer",
      label: "Max Items",
      description: "Stop after this many records. Start small while you check the shape of the records; leave empty to run until the source has no more.",
      min: 1,
      default: 25,
      optional: true,
    },
    waitSeconds: {
      type: "integer",
      label: "Wait Seconds",
      description: "How long to wait for the run to end before returning its `run_id` instead of records. Keep it below this step's timeout. The run keeps going either way.",
      min: 0,
      max: 600,
      default: 25,
      optional: true,
    },
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "Optional. The same key and arguments answer the same run and never charge twice. Set it to a value that identifies this one request, e.g. `order-1042-run`, and reuse that value if the step is retried. 1-200 letters, numbers, `.`, `_`, `:` or `-`. Left empty, a new key is generated for this execution only, so a retry starts and charges a new run.",
      optional: true,
    },
  },
  async run({ $ }) {
    const idempotencyKey = this.idempotencyKey?.trim() || `pd-${randomUUID()}`;
    if (!KEY_PATTERN.test(idempotencyKey)) {
      throw new ConfigurationError("**Idempotency Key** takes 1-200 letters, numbers, `.`, `_`, `:` or `-`.");
    }
    const contract = this.input && typeof this.input === "object"
      ? await this.cleanedweb.getContract({
        $,
        apiId: this.apiId,
        endpointId: this.endpointId,
      })
      : {};
    const response = await this.cleanedweb.startCatalogRun({
      $,
      apiId: this.apiId,
      endpointId: this.endpointId,
      idempotencyKey,
      returnFullResponse: true,
      data: {
        input: parseInput(this.input, contract.input_schema),
        ...(this.maxItems
          ? {
            max_items: this.maxItems,
          }
          : {}),
        wait_seconds: this.waitSeconds ?? 25,
      },
    });
    const body = response.data ?? {};
    if (response.status === 202) {
      const runId = body.run_id ?? body.id;
      $.export("$summary", `Run ${runId} is ${body.status ?? "still running"}; read its records with Get Run Items`);
      return {
        finished: false,
        idempotency_key: idempotencyKey,
        run: body,
      };
    }
    const count = body.records?.length ?? 0;
    $.export("$summary", `Retrieved ${count} record${count === 1
      ? ""
      : "s"} (${body.summary?.status ?? "finished"})`);
    return {
      finished: true,
      idempotency_key: idempotencyKey,
      ...body,
    };
  },
};
