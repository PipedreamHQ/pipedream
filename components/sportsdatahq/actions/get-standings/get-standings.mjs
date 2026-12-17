import app from "../../sportsdatahq.app.mjs";

export default {
  key: "sportsdatahq-get-standings",
  name: "Get Standings",
  description: "Get league standings for a sport. Available for NHL, NFL, NBA, MLB and soccer. Costs 2 credits. [See the documentation](https://sportsdatahq.com/docs)",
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
    season: {
      type: "string",
      label: "Season",
      description: "Season to return. Defaults to the current season. Format depends on the sport (for example `2025` or `20242025`)",
      optional: true,
    },
    conference: {
      type: "string",
      label: "Conference",
      description: "Filter by conference, for sports that have them (NHL, NFL, NBA)",
      optional: true,
    },
    division: {
      type: "string",
      label: "Division",
      description: "Filter by division, for sports that have them (NHL, NFL)",
      optional: true,
    },
  },
  async run({ $ }) {
    const data = {};
    if (this.season) data.season = this.season;
    if (this.conference) data.conference = this.conference;
    if (this.division) data.division = this.division;
    const response = await this.app.callTool({
      $,
      sport: this.sport,
      tool: "get_standings",
      data,
    });
    $.export("$summary", `Retrieved ${this.sport.toUpperCase()} standings`);
    return response;
  },
};
