import { ConfigurationError } from "@pipedream/platform";
import pipedriveApp from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-add-labels",
  name: "Add Labels",
  description: "Adds one or more labels to a lead, person, deal or organization in Pipedrive, keeping the labels it already has unless `replaceExistingLabels` is true. Use it to tag a record without losing its current labels; set `type`, then the record id and label ids that match that type (e.g. type `deal` needs `dealId` and `dealLabelIds`) and leave the other id and label props empty. To take labels off use **Remove Labels** instead; to change other fields use **Update Deal**, **Update Person** or **Update Lead**. The labels are read first and written back, so a label change made by someone else in between can be overwritten. Returns the updated record from Pipedrive including its `label_ids`. Example: type=`deal`, dealId=`318`, dealLabelIds=`[5]` → the deal with `label_ids` now containing 5. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Leads#updateLead)",
  version: "1.0.0",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    pipedriveApp,
    type: {
      type: "string",
      label: "Type",
      description: "The kind of record to label, e.g. `deal`. Then fill only the id and label props of that kind: `lead` uses `leadId` and `leadLabelIds`, `person` uses `personId` and `personLabelIds`, `deal` uses `dealId` and `dealLabelIds`, `organization` uses `organizationId` and `organizationLabelIds`.",
      options: [
        "lead",
        "person",
        "deal",
        "organization",
      ],
    },
    leadId: {
      type: "string",
      label: "Lead ID",
      description: "The UUID of the lead to add labels to. Required when `type` is `lead`. Use **Get All Leads** or **Search Leads** to get it, e.g. `adf21080-0e10-11eb-879b-05d71fb426ec`.",
      optional: true,
    },
    personId: {
      type: "integer",
      label: "Person ID",
      description: "The ID of the person to add labels to. Required when `type` is `person`. Use **List Persons** or **Search Persons** to get it, e.g. `1042`.",
      optional: true,
    },
    dealId: {
      type: "integer",
      label: "Deal ID",
      description: "The ID of the deal to add labels to. Required when `type` is `deal`. Use **List Deals** to get it, e.g. `318`.",
      optional: true,
    },
    organizationId: {
      type: "integer",
      label: "Organization ID",
      description: "The ID of the organization to add labels to. Required when `type` is `organization`. Use **List Organizations** to get it, e.g. `77`.",
      optional: true,
    },
    leadLabelIds: {
      type: "string[]",
      label: "Lead Label IDs",
      description: "The label UUIDs to add to the lead. Required when `type` is `lead`. Use **List Lead Label IDs Options** to get them, e.g. `[\"f08b42a0-4e75-11ea-9643-03698ef1cfd6\"]`.",
      optional: true,
    },
    personLabelIds: {
      type: "integer[]",
      label: "Person Label IDs",
      description: "The label IDs to add to the person. Required when `type` is `person`. Use **List Person Label IDs Options** to get them, e.g. `[12]`.",
      optional: true,
    },
    dealLabelIds: {
      type: "integer[]",
      label: "Deal Label IDs",
      description: "The label IDs to add to the deal. Required when `type` is `deal`. Use **List Deal Label IDs Options** to get them, e.g. `[5]`.",
      optional: true,
    },
    organizationLabelIds: {
      type: "integer[]",
      label: "Organization Label IDs",
      description: "The label IDs to add to the organization. Required when `type` is `organization`. Use **List Organization Label IDs Options** to get them, e.g. `[9]`.",
      optional: true,
    },
    replaceExistingLabels: {
      type: "boolean",
      label: "Replace Existing Labels",
      description: "Set to `true` to replace the existing labels with the new ones, `false` to add the new labels to the existing ones. Defaults to `false`.",
      default: false,
      optional: true,
    },
  },
  methods: {
    async getItem(type) {
      const capitalizedType = this.capitalizedType(type);
      const { data } = await this.pipedriveApp[`get${capitalizedType}`](this[`${type}Id`]);
      return data;
    },
    getLabelIds(type) {
      return this[`${type}LabelIds`] || [];
    },
    capitalizedType(type) {
      return type.charAt(0).toUpperCase() + type.slice(1);
    },
  },
  async run({ $ }) {
    if (!this[`${this.type}Id`]) {
      throw new ConfigurationError(`Provide \`${this.type}Id\` when type is \`${this.type}\`.`);
    }
    if (!this.getLabelIds(this.type).length) {
      throw new ConfigurationError(`Provide at least one label in \`${this.type}LabelIds\` when type is \`${this.type}\`.`);
    }

    let labelIds = this.getLabelIds(this.type);
    if (!this.replaceExistingLabels) {
      const { label_ids: originalLabelIds } = await this.getItem(this.type);
      labelIds = [
        ...new Set([
          ...originalLabelIds,
          ...labelIds,
        ]),
      ];
    }

    let response;
    try {
      response = await this.pipedriveApp[`update${this.capitalizedType(this.type)}`]({
        [`${this.type}Id`]: this[`${this.type}Id`],
        label_ids: labelIds,
      });
    } catch (error) {
      throw new ConfigurationError(`Failed to update ${this.type} labels: ${JSON.stringify(error, null, 2)}`);
    }

    $.export("$summary", `Successfully added ${this.getLabelIds(this.type).length} label(s)`);
    return response;
  },
};
