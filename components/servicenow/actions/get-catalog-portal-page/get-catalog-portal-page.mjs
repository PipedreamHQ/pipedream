import servicenow from "../../servicenow.app.mjs";
import { sysId } from "../../common/utils.mjs";

export default {
  key: "servicenow-get-catalog-portal-page",
  name: "Get Catalog Portal Page",
  description: "Retrieve the ServiceNow portal page data for one catalog item. This preserves the portal response used for UI policies, field defaults, and read-only state. [See the documentation](https://www.servicenow.com/docs/r/zurich/api-reference/rest-apis/c_ServiceCatalogAPI.html)",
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
      propDefinition: [
        servicenow,
        "catalogItemSysId",
      ],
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
