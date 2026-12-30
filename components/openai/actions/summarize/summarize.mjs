import common from "../common/common-helper.mjs";
import constants from "../../common/constants.mjs";

export default {
  ...common,
  name: "Summarize Text",
  version: "0.2.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  key: "openai-summarize",
  description: "Summarize a piece of text with an OpenAI model. Use it to shorten articles, emails, transcripts or notes. Set **Summary Length** to control the size: a word, sentence, paragraph or page. To ask questions about the text or give your own instructions, use **Chat** instead. Returns the summary in `summary` (or a list in `summaries` if **N** is above 1), plus the prompt in `messages`. Example: text=`<a long article>`, length=`sentence` → `summary`: one sentence. [See the documentation](https://platform.openai.com/docs/api-reference/chat)",
  type: "action",
  ai: "optimized",
  props: {
    ...common.props,
    text: {
      label: "Text",
      description: "The full text to summarize. Pass the text itself, not a URL or file path. Example: `The meeting covered the Q3 budget and two new hires.`",
      type: "string",
    },
    length: {
      label: "Summary Length",
      description: "How long the summary should be. Leave empty to let the model decide. Example: `sentence`.",
      type: "string",
      optional: true,
      options: constants.SUMMARIZE_LENGTH,
    },
  },
  methods: {
    ...common.methods,
    systemInstructions() {
      return "Your goal is to summarize the text the user provides. Please follow the length guidelines presented in the prompt.";
    },
    maxLength() {
      return this.length
        ? ` in one ${this.length}`
        : "";
    },
    userMessage() {
      return `Summarize the following text${this.maxLength()}: ${this.text}`;
    },
    formatOutput({
      messages, response,
    }) {
      if (!messages || !response) {
        throw new Error("Invalid API output, please reach out to https://pipedream.com/support");
      }
      const output = {
        messages,
      };
      if (this.n > 1) {
        output.summaries = response.choices?.map(({ message }) => message.content);
      } else {
        output.summary = response.choices?.[0]?.message?.content;
      }
      return output;
    },
  },
};
