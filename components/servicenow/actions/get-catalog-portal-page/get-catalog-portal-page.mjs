import servicenow from "../../servicenow.app.mjs";
import { sysId } from "../../common/utils.mjs";

export default {
  key: "servicenow-get-catalog-portal-page",
  name: "Get Catalog Portal Page",
  description: "Retrieve the ServiceNow portal page data for one catalog item. This preserves the portal response used for UI policies, field defaults, and read-only state.",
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
    catalogItemSysId: {
      type: "string",
      label: "Catalog Item Sys ID",
      description: "The catalog item's 32-character `sys_id`.",
    },
  },
  async run({ $ }) {
    const catalogItemSysId = sysId(this.catalogItemSysId, "Catalog Item Sys ID");
    const response = await this.servicenow.getCatalogItemPortalPage({
      $,
      catalogItemSysId,
    });
    $.export("$summary", `Retrieved the portal page for ${catalogItemSysId}.`);
    return response;
  },
};
