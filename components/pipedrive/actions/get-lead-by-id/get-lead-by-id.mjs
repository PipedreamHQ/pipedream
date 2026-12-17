import pipedriveApp from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-get-lead-by-id",
  name: "Get Lead by ID",
  description: "Gets one lead from Pipedrive by its ID, with its title, owner, linked person or organization, value, label IDs, source and dates. Use it when you already have a lead ID and need its details, for example before **Update Lead**, **Add Labels** or **Remove Labels**. To find a lead ID use **Get All Leads** or **Search Leads**. Returns the lead object; fails when no lead has that ID. Example: leadId=`adf21080-0e10-11eb-879b-05d71fb426ec` → `{\"id\": \"adf21080-0e10-11eb-879b-05d71fb426ec\", \"title\": \"Acme expansion\", \"label_ids\": [\"f08b42a0-4e75-11ea-9643-03698ef1cfd6\"], \"person_id\": 1042}`. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Leads#getLead)",
  version: "0.0.11",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    pipedriveApp,
    leadId: {
      propDefinition: [
        pipedriveApp,
        "leadId",
      ],
      description: "The UUID of the lead to get. Use **Get All Leads** or **Search Leads** to get it, e.g. `adf21080-0e10-11eb-879b-05d71fb426ec`.",
      optional: false,
    },
  },
  async run({ $ }) {
    const { data } = await this.pipedriveApp.getLead(this.leadId);
    $.export("$summary", `Successfully retrieved lead with ID: ${this.leadId}`);
    return data;
  },
};
