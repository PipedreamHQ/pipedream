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
  description: "Run the Workday Guide Script Context change-evaluation endpoint installed in ServiceNow. This evaluates a catalog field change and returns ServiceNow's JSON response unchanged. [See the documentation](https://www.servicenow.com/docs/bundle/zurich-api-reference/page/integrate/custom-web-services/concept/c_CustomWebServices.html)",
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
      propDefinition: [
        servicenow,
        "itemSysId",
      ],
    },
    changedField: {
      type: "string",
      label: "Changed Field",
      description: "The ServiceNow field or catalog variable name that changed. Example: `location`.",
    },
    changedValue: {
      type: "string",
      label: "Changed Value",
      description: "The changed field's new string value. Example: `Dublin`.",
    },
    currentFormValues: {
      type: "string",
      label: "Current Form Values",
      description: "JSON array containing the complete current form state. Example: `[{\"name\":\"location\",\"value\":\"Dublin\"}]`.",
    },
    guideSysId: {
      propDefinition: [
        servicenow,
        "guideSysId",
      ],
      optional: true,
    },
    asUser: {
      propDefinition: [
        servicenow,
        "asUser",
      ],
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
