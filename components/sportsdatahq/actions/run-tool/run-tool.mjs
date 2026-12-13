import app from "../../sportsdatahq.app.mjs";

export default {
  key: "sportsdatahq-run-tool",
  name: "Run Tool",
  description: "Call any SportsDataHQ tool by name, such as `get_games`, `get_player_stats` or `get_play_by_play`. Credits per call vary by tool. [See the documentation](https://sportsdatahq.com/docs)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    sport: {
      propDefinition: [
        app,
        "sport",
      ],
    },
    tool: {
      type: "string",
      label: "Tool",
      description: "The tool name, for example `get_games`. Tool lists are at `https://mcp.sportsdatahq.com/v1/{sport}/tools`",
    },
    arguments: {
      type: "object",
      label: "Arguments",
      description: "The tool's arguments as key-value pairs, for example `{\"date\": \"2026-03-01\"}`",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.app.callTool({
      $,
      sport: this.sport,
      tool: this.tool,
      data: typeof this.arguments === "string"
        ? JSON.parse(this.arguments)
        : (this.arguments ?? {}),
    });
    $.export("$summary", `Ran ${this.tool} for ${this.sport.toUpperCase()}`);
    return response;
  },
};
