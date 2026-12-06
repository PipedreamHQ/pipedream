import app from "../../trainingtrackerhq.app.mjs";

export default {
  key: "trainingtrackerhq-list-training-programs",
  name: "List Training Programs",
  description: "List training items and programs in your TrainingTrackerHQ workspace. [See the documentation](https://trainingtrackerhq.com/integrations/zapier)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    app,
    limit: {
      propDefinition: [
        app,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.listTrainingPrograms({
      $,
      params: {
        limit: this.limit ?? 50,
      },
    });
    $.export("$summary", `Retrieved ${response.data?.length ?? 0} training program(s)`);
    return response;
  },
};
