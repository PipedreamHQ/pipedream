import common from "../common/common-helper.mjs";
import lang from "../common/lang.mjs";

const langOptions = lang.LANGUAGES.map((l) => ({
  label: l.label,
  value: l.value,
}));

export default {
  ...common,
  name: "Translate Text (Whisper)",
  version: "0.2.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  key: "openai-translate-text",
  description: "Translate text from one language to another with an OpenAI model. Use it when the source and target languages are both known. To translate with extra instructions, such as tone or terms to keep, use **Chat** instead. This action takes text only: for audio, run **Create Transcription** first. Returns the translation in `translation` (or a list in `translations` if **N** is above 1), plus `source_lang`, `target_lang` and the prompt in `messages`. Example: text=`Good morning`, sourceLang=`en`, targetLang=`es` → `translation`: `Buenos días`. [See the documentation](https://platform.openai.com/docs/api-reference/chat)",
  type: "action",
  ai: "optimized",
  props: {
    ...common.props,
    text: {
      label: "Text",
      description: "The text to translate. Pass the text itself, not a URL or file path. Example: `Good morning`.",
      type: "string",
    },
    sourceLang: {
      label: "Source language",
      description: "The language the text is in, as an ISO 639-1 code, e.g. `en`",
      type: "string",
      options: langOptions,
    },
    targetLang: {
      label: "Target language",
      description: "The language to translate into, as an ISO 639-1 code, e.g. `es`",
      type: "string",
      options: langOptions,
    },
  },
  methods: {
    ...common.methods,
    systemInstructions() {
      return "Your goal is to translate the text the user provides. Please follow the language guidelines presented in the prompt.";
    },
    userMessage() {
      return `Translate the following text from ISO 639-1 ${this.sourceLang} to ISO 639-1 ${this.targetLang}:\n\n${this.text}`;
    },
    summary() {
      return `Translated text from ${this.sourceLang} to ${this.targetLang}`;
    },
    formatOutput({
      messages, response,
    }) {
      if (!messages || !response) {
        throw new Error("Invalid API output, please reach out to https://pipedream.com/support");
      }
      const output = {
        source_lang: this.sourceLang,
        target_lang: this.targetLang,
        messages,
      };
      if (this.n > 1) {
        output.translations = response.choices?.map(({ message }) => message.content);
      } else {
        output.translation = response.choices?.[0]?.message?.content;
      }
      return output;
    },
  },
};
