import openai from "../../openai.app.mjs";

export default {
  key: "openai-list-responses-model-id-options",
  name: "List Model Options",
  description: "List the models available to the connected OpenAI account for **Analyze Image Content**. Use it to find a value for that action's **Model**. The list is matched by name, so it can include models that don't accept images. Returns a list of model IDs, newest first, e.g. `[\"gpt-6-luna\"]`. [See the documentation](https://platform.openai.com/docs/api-reference/models/list)",
  version: "0.1.0",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    openai,
  },
  async run({ $ }) {
    const options = await openai.propDefinitions.responsesModelId.options.call(this.openai);
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
