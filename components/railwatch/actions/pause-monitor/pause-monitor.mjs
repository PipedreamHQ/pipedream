import railwatch from "../../railwatch.app.mjs";

export default {
  key: "railwatch-pause-monitor",
  name: "Pause Monitor",
  version: "0.0.1",
  description: "Pauses an active RailWatch change monitor by watch ID. [See the documentation](https://alerts.change-monitor-alerts.com/mcp/connectors/)",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    railwatch,
    watchId: {
      propDefinition: [
        railwatch,
        "watchId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.railwatch.pauseMyMonitor($, {
      watchId: this.watchId,
    });
    $.export("$summary", `Paused RailWatch monitor ${this.watchId}`);
    return response;
  },
};
