import { ConfigurationError } from "@pipedream/platform";
import pipedriveApp from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-update-deal",
  name: "Update Deal",
  description: "Changes fields of an existing deal in Pipedrive: title, owner, linked person or organization, stage, value, status and more, and can attach a note. Use it to move a deal to another stage, mark it won or lost, or relink it; get the deal id with **List Deals** or **Get Deal**, and other ids with **List User ID Options** (owner), **List Persons** (person), **List Organizations** (organization) and **List Stages** (stage). To create a deal use **Add Deal** instead; to change only its labels use **Add Labels** or **Remove Labels**. Only the fields you pass are changed; set at least one field or `note`. A stage belongs to one pipeline, so passing `stageId` also moves the deal to that stage's pipeline; pass `pipelineId` alone to move it to the first stage of that pipeline. Returns the updated deal. Example: dealId=`318`, stageId=`9`, status=`won` → the deal now in stage 9 with status `won`. [See the documentation](https://developers.pipedrive.com/docs/api/v2/Deals#updateDeal)",
  version: "0.1.25",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    pipedriveApp,
    dealId: {
      type: "integer",
      label: "Deal ID",
      description: "The ID of the deal to update. Use **List Deals** to get it, e.g. `318`.",
    },
    title: {
      propDefinition: [
        pipedriveApp,
        "dealTitle",
      ],
      description: "The new title of the deal, e.g. `Q3 Renewal`.",
      optional: true,
    },
    ownerId: {
      type: "integer",
      label: "Owner ID",
      description: "The ID of the user who will own the deal. Use **List User ID Options** to get it, e.g. `12345678`.",
      optional: true,
    },
    personId: {
      type: "integer",
      label: "Person ID",
      description: "The ID of the person to link the deal to. Use **List Persons** or **Search Persons** to get it, e.g. `1042`.",
      optional: true,
    },
    orgId: {
      type: "integer",
      label: "Organization ID",
      description: "The ID of the organization to link the deal to. Use **List Organizations** to get it, e.g. `77`.",
      optional: true,
    },
    pipelineId: {
      type: "integer",
      label: "Pipeline ID",
      description: "The ID of the pipeline to move the deal to. Use **List Pipelines** to get it, e.g. `2`. Normally omit it and pass `stageId`: the pipeline follows from the stage.",
      optional: true,
    },
    stageId: {
      type: "integer",
      label: "Stage ID",
      description: "The ID of the stage to move the deal to. Use **List Stages** to get it, e.g. `9`.",
      optional: true,
    },
    value: {
      propDefinition: [
        pipedriveApp,
        "dealValue",
      ],
      description: "The new value of the deal as a number in the deal's currency, e.g. `25000`.",
    },
    currency: {
      propDefinition: [
        pipedriveApp,
        "dealCurrency",
      ],
      description: "The new 3-letter currency code of the deal, e.g. `USD`.",
    },
    status: {
      propDefinition: [
        pipedriveApp,
        "status",
      ],
      description: "The new status of the deal: `open`, `won`, `lost` or `deleted`, e.g. `won`.",
    },
    probability: {
      propDefinition: [
        pipedriveApp,
        "probability",
      ],
      description: "The deal's success probability as a percentage from 0 to 100, e.g. `75`. Only used when deal probability is enabled for the deal's pipeline.",
    },
    lostReason: {
      propDefinition: [
        pipedriveApp,
        "lostReason",
      ],
      description: "Why the deal was lost, e.g. `Chose a competitor`. Use it together with status `lost`.",
    },
    visibleTo: {
      propDefinition: [
        pipedriveApp,
        "visibleTo",
      ],
    },
    note: {
      type: "string",
      label: "Note",
      description: "The content of a note to attach to the deal after it is updated, e.g. `Customer signed the contract`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const data = Object.fromEntries(Object.entries({
      title: this.title,
      owner_id: this.ownerId,
      person_id: this.personId,
      org_id: this.orgId,
      pipeline_id: this.pipelineId,
      stage_id: this.stageId,
      value: this.value,
      currency: this.currency,
      status: this.status,
      probability: this.probability,
      lost_reason: this.lostReason,
      visible_to: this.visibleTo,
    }).filter(([
      , value,
    ]) => value !== undefined && value !== ""));

    if (!Object.keys(data).length && !this.note) {
      throw new ConfigurationError("Set at least one field to update, or a `note` to attach.");
    }

    try {
      const resp = Object.keys(data).length
        ? await this.pipedriveApp.updateDeal({
          dealId: this.dealId,
          ...data,
        })
        : await this.pipedriveApp.getDeal(this.dealId);

      if (this.note) {
        await this.pipedriveApp.addNote({
          content: this.note,
          deal_id: this.dealId,
        });
      }

      $.export("$summary", `Successfully updated deal ${this.dealId}`);

      return resp;

    } catch (err) {
      throw new ConfigurationError(err?.error || err?.message || String(err));
    }
  },
};
