import servicenow from "../../servicenow.app.mjs";
import {
  optionalSysId,
  serializedFormValues,
} from "../../common/guide-script-context.mjs";
import { sysId } from "../../common/utils.mjs";

export default {
  key: "servicenow-guide-initial-state",
  name: "Guide Initial State",
  description: "Run the Workday Guide Script Context initial-state endpoint installed in ServiceNow. This evaluates the catalog form's starting script state and returns ServiceNow's JSON response unchanged.",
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
    requestedFor: {
      type: "string",
      label: "Requested For",
      description: "Optional `sys_id` of the requested-for user.",
      optional: true,
    },
    seed: {
      type: "string",
      label: "Seed",
      description: "Optional JSON array of initial `{ \"name\", \"value\" }` form values.",
      optional: true,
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
    const requestedFor = optionalSysId(this.requestedFor, "Requested For");
    const guideSysId = optionalSysId(this.guideSysId, "Guide Sys ID");
    const asUser = optionalSysId(this.asUser, "As User");
    const seed = this.seed == null || this.seed === ""
      ? undefined
      : serializedFormValues(this.seed, "Seed");

    const response = await this.servicenow.getGuideScriptInitialState({
      $,
      itemSysId,
      requestedFor,
      seed,
      guideSysId,
      asUser,
    });
    $.export("$summary", `Evaluated the initial script state for ${itemSysId}.`);
    return response;
  },
};
