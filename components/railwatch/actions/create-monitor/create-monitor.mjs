import railwatch from "../../railwatch.app.mjs";

export default {
  key: "railwatch-create-monitor",
  name: "Create Monitor",
  version: "0.0.1",
  description: "Creates a RailWatch change monitor for a 2GIS business search (or other configured vertical). [See the documentation](https://alerts.change-monitor-alerts.com/monitors/2gis-places-saas/)",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    railwatch,
    vertical: {
      propDefinition: [
        railwatch,
        "vertical",
      ],
      default: "2gis-places-saas",
    },
    query: {
      propDefinition: [
        railwatch,
        "query",
      ],
    },
    name: {
      propDefinition: [
        railwatch,
        "name",
      ],
    },
    minDropPct: {
      propDefinition: [
        railwatch,
        "minDropPct",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.railwatch.createFreeMonitor($, {
      vertical: this.vertical || "2gis-places-saas",
      query: this.query,
      name: this.name,
      minDropPct: this.minDropPct,
    });
    $.export("$summary", `Successfully created RailWatch monitor ${response.watchId} (${response.vertical})`);
    return response;
  },
};
