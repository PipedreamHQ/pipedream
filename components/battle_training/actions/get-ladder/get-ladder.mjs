import battleTraining from "../../battle_training.app.mjs";

export default {
  key: "battle_training-get-ladder",
  name: "Get Ladder",
  description: "Get the top entries of the public battle.training Armor ladder, each with rank, bot name, score, rating, rating deviation and win-loss-draw record. Ratings are Bradley-Terry, refit hourly. [See the documentation](https://api.battle.training/llms.txt)",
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
    const { entries = [] } = await this.battleTraining.getLadder({ $ });
    const top = entries.slice(0, this.limit ?? 20);
    $.export("$summary", `Returned ${top.length} ladder entr${top.length === 1 ? "y" : "ies"}`);
    return top;
  },
};
