import listingrail from "../../listingrail.app.mjs";
import { summarizeMonitor } from "../../common/utils.mjs";

export default {
  key: "listingrail-list-monitors",
  name: "List Monitors",
  description: "List the daily data feed monitors in the connected Listingrail account with their source, location, filters, webhook URL and last check counts. Use **Get Monitor Changes** to read the latest new, price-changed and removed listings for a monitor. [See the documentation](https://listingrail.com/docs/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    listingrail,
  },
  async run({ $ }) {
    const response = await this.listingrail.listMonitors({
      $,
    });
    const monitors = (response.monitors || []).map(summarizeMonitor);
    $.export("$summary", `Found ${monitors.length} monitors (${response.slots} slots on this plan)`);
    $.export("slots", response.slots);
    return monitors;
  },
};
