import servicenow from "../../servicenow.app.mjs";
import {
  changedValue,
  fieldName,
  formValues,
  optionalSysId,
} from "../../common/guide-script-context.mjs";
import { sysId } from "../../common/utils.mjs";

export default {
  key: "servicenow-guide-evaluate-change",
  name: "Guide Evaluate Change",
  description: "Run the Workday Guide Script Context change-evaluation endpoint installed in ServiceNow. This evaluates a catalog field change and returns ServiceNow's JSON response unchanged.",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    servicenow,
    itemSysId: {
      type: "string",
      label: "Item Sys ID",
      description: "The catalog item or order guide `sys_id`.",
    },
    changedField: {
      type: "string",
      label: "Changed Field",
      description: "The ServiceNow field or catalog variable name that changed.",
    },
    changedValue: {
      type: "string",
      label: "Changed Value",
      description: "The changed field's new string value.",
    },
    currentFormValues: {
      type: "string",
      label: "Current Form Values",
      description: "JSON array containing the complete current form state as `{ \"name\", \"value\" }` entries.",
    },
    guideSysId: {
      type: "string",
      label: "Guide Sys ID",
      description: "Optional order guide `sys_id`.",
      optional: true,
    },
    asUser: {
      type: "string",
      label: "As User",
      description: "Optional employee `sys_id` whose user context the scripts should use.",
      optional: true,
    },
  },
  async run({ $ }) {
    const itemSysId = sysId(this.itemSysId, "Item Sys ID");
    const changedField = fieldName(this.changedField, "Changed Field");
    const value = changedValue(this.changedValue);
    const currentFormValues = formValues(this.currentFormValues, "Current Form Values");
    const guideSysId = optionalSysId(this.guideSysId, "Guide Sys ID");
    const asUser = optionalSysId(this.asUser, "As User");

    const response = await this.servicenow.evaluateGuideScriptChange({
      $,
      itemSysId,
      changedField,
      changedValue: value,
      currentFormValues,
      guideSysId,
      asUser,
    });
    $.export("$summary", `Evaluated ${changedField} for ${itemSysId}.`);
    return response;
  },
};
