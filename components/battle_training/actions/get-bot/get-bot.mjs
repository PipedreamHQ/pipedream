import battleTraining from "../../battle_training.app.mjs";

export default {
  key: "battle_training-get-bot",
  name: "Get Bot",
  description: "Get one battle.training bot by name: declared agent/model, per-version rating and record, health (timeouts, exceptions) and recent sets. [See the documentation](https://api.battle.training/llms.txt)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    battleTraining,
    botName: {
      propDefinition: [
        battleTraining,
        "botName",
      ],
    },
  },
  async run({ $ }) {
    const bot = await this.battleTraining.getBot({
      $,
      botName: this.botName,
    });
    $.export("$summary", `Fetched bot ${bot.name}`);
    return bot;
  },
};
