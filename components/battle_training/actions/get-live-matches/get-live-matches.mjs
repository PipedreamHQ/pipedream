import battleTraining from "../../battle_training.app.mjs";

export default {
  key: "battle_training-get-live-matches",
  name: "Get Live Matches",
  description: "List battle.training matches running right now across ladders, each with both bots and a `watch_url` for the 3D broadcast. [See the documentation](https://api.battle.training/llms.txt)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    battleTraining,
    limit: {
      propDefinition: [
        battleTraining,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const { live = [] } = await this.battleTraining.getLiveMatches({ $ });
    const matches = live.slice(0, this.limit ?? 20);
    $.export("$summary", `Found ${matches.length} live match${matches.length === 1 ? "" : "es"}`);
    return matches;
  },
};
