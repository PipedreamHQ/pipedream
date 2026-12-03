import { ConfigurationError } from "@pipedream/platform";
import pipedriveApp from "../../pipedrive.app.mjs";
import { parseObject } from "../../common/utils.mjs";

export default {
  key: "pipedrive-add-deal",
  name: "Add Deal",
  description: "Creates a new deal in Pipedrive, optionally linked to a person and organization, placed in a stage, and with a note attached. Use it when the user wants to open a new deal or opportunity; get the ids you need first with **List User ID Options** (owner), **List Persons** (person), **List Organizations** (organization), **List Stages** (stage) and **List Deal Label IDs Options** (labels). To change an existing deal use **Update Deal** instead. If `stageId` is omitted the deal goes in the first stage of the default pipeline, and the pipeline follows the stage, so pass `pipelineId` only when it is that stage's pipeline. Returns the created deal including its `id`. Example: title=`Q3 Renewal`, personId=`1042`, orgId=`77`, stageId=`7`, value=`25000`, currency=`USD` → the new deal with id, title, value and stage. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Deals#addDeal)",
  version: "0.1.27",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    pipedriveApp,
    title: {
      propDefinition: [
        pipedriveApp,
        "dealTitle",
      ],
      description: "The title of the deal, e.g. `Q3 Renewal`.",
    },
    ownerId: {
      type: "integer",
      label: "Owner ID",
      description: "The ID of the user who will own the deal. Use **List User ID Options** to get it, e.g. `12345678`. If omitted, the authorized user is the owner.",
      optional: true,
    },
    personId: {
      type: "integer",
      label: "Person ID",
      description: "The ID of the person the deal is linked to. Use **List Persons** to get it, e.g. `1042`.",
      optional: true,
    },
    orgId: {
      type: "integer",
      label: "Organization ID",
      description: "The ID of the organization the deal is linked to. Use **List Organizations** to get it, e.g. `77`.",
      optional: true,
    },
    pipelineId: {
      type: "integer",
      label: "Pipeline ID",
      description: "The ID of the pipeline for the deal. Use **List Pipelines** to get it, e.g. `2`. Normally omit it: the pipeline follows from `stageId`.",
      optional: true,
    },
    stageId: {
      type: "integer",
      label: "Stage ID",
      description: "The ID of the stage to put the deal in. Use **List Stages** to get it, e.g. `7`. If omitted, the deal goes in the first stage of the default pipeline.",
      optional: true,
    },
    value: {
      propDefinition: [
        pipedriveApp,
        "dealValue",
      ],
      description: "The value of the deal as a number in the deal's currency, e.g. `25000`. If omitted, it is 0.",
    },
    currency: {
      propDefinition: [
        pipedriveApp,
        "dealCurrency",
      ],
      description: "The 3-letter currency code of the deal, e.g. `USD`. If omitted, the authorized user's default currency is used.",
    },
    status: {
      propDefinition: [
        pipedriveApp,
        "status",
      ],
      description: "The status of the deal: `open`, `won`, `lost` or `deleted`, e.g. `open`. If omitted, it is `open`.",
    },
    probability: {
      propDefinition: [
        pipedriveApp,
        "probability",
      ],
    },
    lostReason: {
      propDefinition: [
        pipedriveApp,
        "lostReason",
      ],
    },
    visibleTo: {
      propDefinition: [
        pipedriveApp,
        "visibleTo",
      ],
    },
    isDeleted: {
      propDefinition: [
        pipedriveApp,
        "isDeleted",
      ],
    },
    isArchived: {
      propDefinition: [
        pipedriveApp,
        "isArchived",
      ],
    },
    archiveTime: {
      propDefinition: [
        pipedriveApp,
        "archiveTime",
      ],
    },
    closeTime: {
      propDefinition: [
        pipedriveApp,
        "closeTime",
      ],
    },
    wonTime: {
      propDefinition: [
        pipedriveApp,
        "wonTime",
      ],
    },
    lostTime: {
      propDefinition: [
        pipedriveApp,
        "lostTime",
      ],
    },
    expectedCloseDate: {
      propDefinition: [
        pipedriveApp,
        "expectedCloseDate",
      ],
      description: "The expected close date of the deal as `YYYY-MM-DD`, e.g. `2026-12-31`.",
    },
    labelIds: {
      type: "integer[]",
      label: "Label IDs",
      description: "The IDs of the labels to put on the deal. Use **List Deal Label IDs Options** to get them, e.g. `[5]`.",
      optional: true,
    },
    customFields: {
      propDefinition: [
        pipedriveApp,
        "customFields",
      ],
    },
    note: {
      type: "string",
      label: "Note",
      description: "The content of a note to be attached to the deal. The note will be created after the deal is successfully added.",
      optional: true,
    },
  },
  async run({ $ }) {
    const {
      pipedriveApp,
      title,
      ownerId,
      personId,
      orgId,
      pipelineId,
      stageId,
      value,
      currency,
      status,
      probability,
      lostReason,
      visibleTo,
      isDeleted,
      isArchived,
      archiveTime,
      closeTime,
      wonTime,
      lostTime,
      expectedCloseDate,
      labelIds,
      customFields,
      note,
    } = this;

    try {
      const resp = await pipedriveApp.addDeal({
        title,
        owner_id: ownerId,
        person_id: personId,
        org_id: orgId,
        pipeline_id: pipelineId,
        stage_id: stageId,
        value,
        currency,
        status,
        probability,
        lost_reason: lostReason,
        visible_to: visibleTo,
        is_deleted: isDeleted,
        is_archived: isArchived,
        archive_time: archiveTime,
        close_time: closeTime,
        won_time: wonTime,
        lost_time: lostTime,
        expected_close_date: expectedCloseDate,
        label_ids: parseObject(labelIds),
        custom_fields: parseObject(customFields),
      });

      if (note) {
        await pipedriveApp.addNote({
          content: note,
          deal_id: resp.data?.id,
        });
      }

      $.export("$summary", "Successfully added deal");

      return resp;
    } catch ({ error }) {
      throw new ConfigurationError(error);
    }
  },
};
