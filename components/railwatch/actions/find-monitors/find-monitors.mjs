import railwatch from "../../railwatch.app.mjs";

export default {
  key: "railwatch-find-monitors",
  name: "Find Monitors",
  version: "0.0.1",
  description: "Lists and filters your active RailWatch change monitors by monitor type, name, query, or watch ID. [See the documentation](https://alerts.change-monitor-alerts.com/mcp/connectors/)",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    railwatch,
    vertical: {
      propDefinition: [
        railwatch,
        "vertical",
      ],
      optional: true,
    },
    watchId: {
      propDefinition: [
        railwatch,
        "watchId",
      ],
      optional: true,
    },
    name: {
      type: "string",
      label: "Monitor Name Contains",
      description: "Case-insensitive substring filter on the monitor name, e.g. `Dentists`.",
      optional: true,
    },
    query: {
      type: "string",
      label: "Query Contains",
      description: "Case-insensitive substring filter on the monitored 2GIS search or URL, e.g. `kz/almaty`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const monitors = await this.railwatch.listMyMonitors($);
    const filtered = monitors.filter((monitor) => {
      if (this.watchId && monitor.watchId !== this.watchId) {
        return false;
      }
      if (this.vertical && monitor.vertical !== this.vertical) {
        return false;
      }
      if (this.name && !monitor.name.toLowerCase().includes(this.name.toLowerCase())) {
        return false;
      }
      if (this.query && !monitor.query.toLowerCase().includes(this.query.toLowerCase())) {
        return false;
      }
      return true;
    });
    $.export("$summary", `Found ${filtered.length} RailWatch monitor${filtered.length === 1
      ? ""
      : "s"}`);
    return filtered;
  },
};
