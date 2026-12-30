import openai from "../../openai.app.mjs";

export default {
  key: "openai-list-chat-completion-model-id-options",
  name: "List Model Options",
  description: "List the chat models available to the connected OpenAI account. Use it to find a value for **Model** in **Chat**, **Chat With Responses API**, **Chat using Functions**, **Chat using File Search**, **Summarize Text**, **Translate Text (Whisper)** and **Classify Items into Categories**. The list is matched by name, so it can include audio or transcription models that don't work for chat. Returns a list of model IDs, newest first, e.g. `[\"gpt-6-luna\"]`. [See the documentation](https://platform.openai.com/docs/api-reference/models/list)",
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
    const options = await openai.propDefinitions.chatCompletionModelId.options
      .call(this.openai);
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
