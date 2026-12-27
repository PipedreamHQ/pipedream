import listingrail from "../../listingrail.app.mjs";

export default {
  key: "listingrail-delete-monitor",
  name: "Delete Monitor",
  description: "Permanently delete a Listingrail data feed monitor so it stops checking and posting daily diffs. Use **List Monitors** to find monitor IDs. [See the documentation](https://listingrail.com/docs/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    listingrail,
    monitorId: {
      propDefinition: [
        listingrail,
        "monitorId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.listingrail.deleteMonitor({
      $,
      monitorId: this.monitorId,
    });
    $.export("$summary", `Deleted monitor #${response.deleted}`);
    return response;
  },
};
