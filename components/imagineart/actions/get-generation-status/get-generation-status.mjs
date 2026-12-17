import app from "../../imagineart.app.mjs";

export default {
  key: "imagineart-get-generation-status",
  name: "Get Generation Status",
  description: "Check an image or video generation started by **Generate Image**, **Edit Image** or **Generate Frame Video**. Poll every few seconds until `status` is `completed` (outputs are in `images` or `videos`) or `failed`. [See the documentation](https://platform.imagine.art/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    generationId: {
      propDefinition: [
        app,
        "generationId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.getGenerationStatus({
      $,
      generationId: this.generationId.trim(),
    });
    $.export("$summary", `Generation ${response.data.id} is ${response.data.status}`);
    return response.data;
  },
};
