import { ConfigurationError } from "@pipedream/platform";
import pipedriveApp from "../../pipedrive.app.mjs";

const ENTITY_TYPES = [
  "lead",
  "person",
  "deal",
  "organization",
];

export default {
  key: "pipedrive-remove-labels",
  name: "Remove Labels",
  description: "Removes one or more specific labels from a lead, person, deal or organization in Pipedrive, leaving all its other labels intact. Use it to untag a record; pass the `type`, the record's `entityId` and the `labelIds` to remove. To add labels use **Add Labels** instead; to see a label's id use the List Lead, Person, Organization or Deal Label IDs Options action for that type. The labels are read first and written back, so a label change made by someone else in between can be overwritten. Returns the updated record including its remaining `label_ids`, or the unchanged record if none of the labels were on it. Example: type=`person`, entityId=`1042`, labelIds=`[\"12\"]` → the person without label 12. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Leads#updateLead)",
  version: "0.0.3",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    pipedriveApp,
    type: {
      type: "string",
      label: "Entity Type",
      description: "The kind of record to remove labels from, e.g. `person`.",
      options: ENTITY_TYPES,
    },
    entityId: {
      type: "string",
      label: "Entity ID",
      description: "The ID of the record to remove labels from: a lead UUID or a numeric person, deal or organization ID. Use **Get All Leads**, **List Persons**, **List Deals** or **List Organizations** to get it, e.g. `1042`.",
    },
    labelIds: {
      type: "string[]",
      label: "Label IDs",
      description: "The IDs of the labels to remove. Use **List Lead Label IDs Options**, **List Person Label IDs Options**, **List Organization Label IDs Options** or **List Deal Label IDs Options** for the record's type to get them, e.g. `[\"12\"]`.",
    },
  },
  methods: {
    capitalizedType(type) {
      return type.charAt(0).toUpperCase() + type.slice(1);
    },
    async getItem(type, id) {
      const capitalizedType = this.capitalizedType(type);
      const response = await this.pipedriveApp[`get${capitalizedType}`](id);
      return response?.data ?? response;
    },
  },
  async run({ $ }) {
    const {
      type, labelIds,
    } = this;
    // Leads use UUIDs; persons, deals and organizations use numeric IDs.
    const entityId = type === "lead"
      ? this.entityId
      : Number(this.entityId);

    if (!entityId || (type !== "lead" && !Number.isInteger(entityId))) {
      throw new ConfigurationError(`Please provide a valid ${type} ID.`);
    }

    if (!labelIds?.length) {
      throw new ConfigurationError("Please select at least one label to remove.");
    }

    const item = await this.getItem(type, entityId);
    const currentLabelIds = item?.label_ids ?? [];

    const removeSet = new Set(labelIds.map(String));
    const updatedLabelIds = currentLabelIds.filter(
      (id) => !removeSet.has(String(id)),
    );

    const removedCount = currentLabelIds.length - updatedLabelIds.length;
    if (removedCount === 0) {
      $.export("$summary", "No matching labels found on the item — nothing was changed.");
      return item;
    }

    const response = await this.pipedriveApp[`update${this.capitalizedType(type)}`]({
      [`${type}Id`]: entityId,
      label_ids: updatedLabelIds,
    });
    const updatedItem = response?.data ?? response;

    $.export(
      "$summary",
      `Successfully removed ${removedCount} label(s) from the ${type}. ${updatedLabelIds.length} label(s) remain.`,
    );

    return updatedItem;
  },
};
