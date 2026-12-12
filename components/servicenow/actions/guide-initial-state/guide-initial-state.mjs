import servicenow from "../../servicenow.app.mjs";
import {
  optionalSysId,
  serializedFormValues,
} from "../../common/guide-script-context.mjs";
import { sysId } from "../../common/utils.mjs";

export default {
  key: "servicenow-guide-initial-state",
  name: "Guide Initial State",
  description: "Run the Workday Guide Script Context initial-state endpoint installed in ServiceNow. This evaluates the catalog form's starting script state and returns ServiceNow's JSON response unchanged. [See the documentation](https://www.servicenow.com/docs/bundle/zurich-api-reference/page/integrate/custom-web-services/concept/c_CustomWebServices.html)",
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
    requestedFor: {
      propDefinition: [
        servicenow,
        "requestedFor",
      ],
    },
    seed: {
      type: "string",
      label: "Seed",
      description: "Optional JSON array of initial form values. Example: `[{\"name\":\"location\",\"value\":\"Dublin\"}]`.",
      optional: true,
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
