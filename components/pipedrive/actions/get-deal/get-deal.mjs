import pipedriveApp from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-get-deal",
  name: "Get Deal",
  description: "Gets one deal from Pipedrive by its ID, with all of its fields: title, value, currency, status, stage, pipeline, owner, linked person and organization, dates and custom field values. Use it when you already have a deal ID and need its current details, for example before **Update Deal** or **Merge Deals**. To find a deal ID use **List Deals**; to see several deals at once use **List Deals** instead. Returns the deal under `data`; fails when no deal has that ID. Example: dealId=`318` → `{\"success\": true, \"data\": {\"id\": 318, \"title\": \"Q3 Renewal\", \"value\": 25000, \"currency\": \"USD\", \"stage_id\": 7, \"status\": \"open\"}}`. [See the documentation](https://developers.pipedrive.com/docs/api/v2/Deals#getDeal)",
  version: "0.0.4",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    pipedriveApp,
    dealId: {
      propDefinition: [
        pipedriveApp,
        "dealId",
      ],
      description: "The ID of the deal to get. Use **List Deals** to get it, e.g. `318`.",
      optional: false,
    },
  },
  async run({ $ }) {
    const response = await this.pipedriveApp.getDeal(this.dealId);
    $.export("$summary", `Successfully retrieved deal with ID ${this.dealId}`);
    return response;
  },
};
