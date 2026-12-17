import app from "../../sportsdatahq.app.mjs";
import constants from "../../common/constants.mjs";

export default {
  key: "sportsdatahq-search-players",
  name: "Search Players",
  description: "Find players by name to get the player IDs other tools use. Costs 1 to 2 credits. [See the documentation](https://sportsdatahq.com/docs)",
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
    name: {
      type: "string",
      label: "Name",
      description: "Full or partial player name",
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of players to return",
      optional: true,
      min: 1,
      max: 50,
    },
  },
  async run({ $ }) {
    const key = constants.QUERY_SEARCH_SPORTS.includes(this.sport)
      ? "query"
      : "name";
    const data = {
      [key]: this.name,
    };
    if (this.limit) data.limit = this.limit;
    const response = await this.app.callTool({
      $,
      sport: this.sport,
      tool: "search_players",
      data,
    });
    $.export("$summary", `Searched ${this.sport.toUpperCase()} players for "${this.name}"`);
    return response;
  },
};
