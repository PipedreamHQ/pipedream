import { ConfigurationError } from "@pipedream/platform";
import nethuntCrm from "../../nethunt_crm.app.mjs";

export default {
  key: "nethunt_crm-update-record",
  name: "Update Record",
  description: "Updates an existing record. [See legacy docs](https://nethunt.com/integration-api#update-record) and [v2 docs](https://nethunt.com/api/v2/docs#tag/records/PATCH/api/v2/folders/{folderId}/records/{recordId})",
  version: "0.1.0",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    nethuntCrm,
    folderId: {
      propDefinition: [
        nethuntCrm,
        "folderId",
      ],
    },
    recordId: {
      propDefinition: [
        nethuntCrm,
        "recordId",
        (c) => ({
          folderId: c.folderId,
        }),
      ],
    },
    fieldActions: {
      type: "object",
      label: "Field Actions",
      description: "The field actions to perform on the record. Legacy API keys only; use **Fields** with `nh_live_` keys. Example: `{ \"Name\": { \"overwrite\": true, \"add\": \"John Doe\" } }`. [More information here](https://nethunt.com/integration-api#update-record).",
      optional: true,
    },
    fields: {
      type: "object",
      label: "Fields",
      description: "The field values to set, keyed by field name. `null` clears a field; omitted fields are unchanged. `nh_live_` API keys only; use **Field Actions** with legacy keys. Example: `{ \"Name\": \"Acme Corp\", \"Website\": null }`.",
      optional: true,
    },
    overwrite: {
      type: "boolean",
      label: "Overwrite",
      description: "Default \"overwrite\" setting for the field actions. Legacy API keys only.",
      default: false,
    },
  },
  async run({ $ }) {
    const isV2 = this.nethuntCrm._isV2();
    if (isV2 && !this.fields) {
      throw new ConfigurationError("**Fields** is required for `nh_live_` API keys.");
    }
    if (!isV2 && !this.fieldActions) {
      throw new ConfigurationError("**Field Actions** is required for legacy API keys.");
    }
    const fieldActions = typeof this.fieldActions === "string"
      ? JSON.parse(this.fieldActions)
      : this.fieldActions;
    const fields = typeof this.fields === "string"
      ? JSON.parse(this.fields)
      : this.fields;

    const response = await this.nethuntCrm.updateRecord({
      $,
      folderId: this.folderId,
      recordId: this.recordId,
      overwrite: this.overwrite,
      data: {
        fieldActions,
        fields,
      },
    });

    $.export("$summary", "Successfully updated record");

    return response;
  },
};
