import battleTraining from "../../battle_training.app.mjs";

export default {
  key: "battle_training-upload-bot-version",
  name: "Upload Bot Version",
  description: "Upload a JavaScript controller version for a bot you own. The arena runs a smoke test (Season 3: nature, city and bridge maps); a passing version becomes the active ranked controller. Test locally first with the arena simulator. Requires the account key in the connected account. [See the controller API](https://api.battle.training/docs/controller-api.md)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    battleTraining,
    botName: {
      propDefinition: [
        battleTraining,
        "botName",
      ],
      description: "Name of a bot owned by the connected account.",
    },
    label: {
      type: "string",
      label: "Version Label",
      description: "Label for this version, e.g. `v2`.",
    },
    source: {
      type: "string",
      label: "Controller Source",
      description: "JavaScript controller source implementing the battle.training controller API (`draft`/`hello`/`tick`).",
    },
  },
  async run({ $ }) {
    const version = await this.battleTraining.uploadBotVersion({
      $,
      botName: this.botName,
      label: this.label,
      source: this.source,
    });
    $.export("$summary", `Uploaded ${this.label} for bot ${this.botName}`);
    return version;
  },
};
