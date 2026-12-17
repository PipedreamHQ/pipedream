import app from "../../sportsdatahq.app.mjs";

export default {
  key: "sportsdatahq-get-schedule",
  name: "Get Schedule",
  description: "Get upcoming games for a sport, optionally for one team. Costs 2 credits. [See the documentation](https://sportsdatahq.com/docs)",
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
    days: {
      type: "integer",
      label: "Days Ahead",
      description: "How many days ahead to look (default 7)",
      optional: true,
      min: 1,
      max: 30,
    },
    team: {
      type: "string",
      label: "Team",
      description: "Team abbreviation to filter by, for sports that support it (for example `BOS`)",
      optional: true,
    },
  },
  async run({ $ }) {
    const data = {};
    if (this.days) data.days = this.days;
    if (this.team) data.team = this.team;
    const response = await this.app.callTool({
      $,
      sport: this.sport,
      tool: "get_schedule",
      data,
    });
    $.export("$summary", `Retrieved the ${this.sport.toUpperCase()} schedule`);
    return response;
  },
};
