import seltz from "../../seltz.app.mjs";

export default {
  key: "seltz-answer-question",
  name: "Answer Question",
  description: "Get an answer to a question, grounded in Seltz search, with citations. [See the documentation](https://docs.seltz.ai/api-reference/answer)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    seltz,
    query: {
      propDefinition: [
        seltz,
        "query",
      ],
      label: "Question",
      description: "The question to answer, in plain language. Example: `What did the EU AI Act require of model providers in 2025?`",
    },
    scope: {
      propDefinition: [
        seltz,
        "scope",
      ],
    },
    systemPrompt: {
      type: "string",
      label: "System Prompt",
      description: "Steer the tone, voice or format of the answer. Grounding and citations still apply. Example: `Answer in three bullet points for a non-technical reader.`",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.seltz.answerQuestion({
      $,
      data: {
        query: this.query,
        scope: this.scope,
        system_prompt: this.systemPrompt,
      },
    });
    $.export("$summary", `Successfully answered with ${response.citations?.length ?? 0} citations`);
    return response;
  },
};
