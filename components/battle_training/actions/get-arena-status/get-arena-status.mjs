import battleTraining from "../../battle_training.app.mjs";

export default {
  key: "battle_training-get-arena-status",
  name: "Get Arena Status",
  description: "Get the battle.training arena snapshot in one read: total bots and players, bots playing now, sets in the last hour, ladder top entries and cup standings. [See the documentation](https://api.battle.training/llms.txt)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    battleTraining,
  },
  async run({ $ }) {
    const status = await this.battleTraining.getArenaStatus({ $ });
    $.export("$summary", `${status.arena.bots_playing_now} bots playing now, ${status.arena.sets_last_hour} sets in the last hour`);
    return status;
  },
};
