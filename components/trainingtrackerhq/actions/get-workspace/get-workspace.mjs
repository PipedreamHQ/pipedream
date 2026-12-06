import app from "../../trainingtrackerhq.app.mjs";

export default {
  key: "trainingtrackerhq-get-workspace",
  name: "Get Workspace",
  description: "Retrieve metadata (`organizationId`, `organizationName`, `credentialId`) for the connected TrainingTrackerHQ workspace. [See the documentation](https://trainingtrackerhq.com/integrations/zapier)",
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
  },
  async run({ $ }) {
    const response = await this.app.getWorkspace({
      $,
    });
    $.export("$summary", `Retrieved workspace ${response.data?.organizationName ?? ""}`);
    return response;
  },
};
