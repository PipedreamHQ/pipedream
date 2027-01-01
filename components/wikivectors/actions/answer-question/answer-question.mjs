import wikivectors from "../../wikivectors.app.mjs";
import {
  cleanObject,
  normalizeStringList,
} from "../../common/utils.mjs";

export default {
  key: "wikivectors-answer-question",
  name: "Answer Question",
  description: "Generate a short answer grounded in current English Wikipedia with paragraph citations and revision permalinks. [See the documentation](https://wikivectors.com/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    wikivectors,
    query: {
      propDefinition: [
        wikivectors,
        "query",
      ],
      label: "Question",
      description: "Plain-English question to answer from current English Wikipedia, e.g. `What causes the northern lights?`.",
    },
    options: {
      propDefinition: [
        wikivectors,
        "options",
      ],
    },
  },
  async run({ $ }) {
    const query = typeof this.query === "string"
      ? this.query.trim()
      : "";
    if (!query) {
      throw new Error("Question is required.");
    }
    const normalizedOptions = normalizeStringList(this.options);
    const data = cleanObject({
      query,
      options: normalizedOptions.length > 0
        ? normalizedOptions
        : undefined,
    });
    const response = await this.wikivectors.answerQuestion({
      $,
      data,
    });
    if (response?.answered === false) {
      $.export("$summary", "No grounded Wikipedia answer found for query");
    } else {
      const sourceCount = Array.isArray(response?.sources)
        ? response.sources.length
        : 0;
      const noun = sourceCount === 1
        ? "source"
        : "sources";
      $.export("$summary", `Answered question with ${sourceCount} Wikipedia ${noun}`);
    }
    return response;
  },
};
