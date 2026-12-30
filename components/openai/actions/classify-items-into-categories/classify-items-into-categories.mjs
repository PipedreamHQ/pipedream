import common from "../common/common-helper.mjs";

export default {
  ...common,
  name: "Classify Items into Categories",
  version: "0.2.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  key: "openai-classify-items-into-categories",
  description: "Sort a list of items into categories you provide, with an OpenAI model. Use it to label tickets, tag feedback, or group names. The model is told to use only the given categories, so include a catch-all such as `Other` if some items may not fit. For labels that need more explanation, use **Chat** instead. Returns `categorizations`, a list of objects with `item` and `category`, plus the prompt in `messages`; `categorizations` is missing if the model didn't return valid JSON. If **N** is above 1, it holds one such list per completion instead, skipping any with invalid JSON, so it can be empty. Example: items=`[\"dog\",\"George Washington\"]`, categories=`[\"people\",\"pets\"]` → `[{\"item\":\"dog\",\"category\":\"pets\"},{\"item\":\"George Washington\",\"category\":\"people\"}]`. [See the documentation](https://platform.openai.com/docs/api-reference/chat)",
  type: "action",
  ai: "optimized",
  props: {
    ...common.props,
    info: {
      type: "alert",
      alertType: "info",
      content: `Provide a list of **items** and a list of **categories**. The output will contain an array of objects, each with properties \`item\` and \`category\`
        \nExample:
        \nIf **Categories** is \`["people", "pets"]\`, and **Items** is \`["dog", "George Washington"]\`
        \n The output will contain the following categorizations:
        \n \`[{"item":"dog","category":"pets"},{"item":"George Washington","category":"people"}]\`
      `,
    },
    items: {
      label: "Items",
      description: "The items to categorize, e.g. `[\"dog\",\"George Washington\"]`",
      type: "string[]",
    },
    categories: {
      label: "Categories",
      description: "The categories to choose from, e.g. `[\"people\",\"pets\"]`",
      type: "string[]",
    },
  },
  methods: {
    ...common.methods,
    systemInstructions() {
      return "Your goal is to categorize items into specific categories and produce ONLY JSON. The user will provide both the items and categories. Please only categorize items into the specific categories, and no others, and output ONLY JSON.";
    },
    outputFormat() {
      return "Please only categorize items into the specific categories, and no others. Output a valid JSON string — an array of objects, where each object has the following properties: item, category. Do not return any English text other than the JSON, either before or after the JSON. I need to parse the response as JSON, and parsing will fail if you return any English before or after the JSON";
    },
    userMessage() {
      return `Categorize each of the following items:\n\n${this.items.join("\n")}\n\ninto one of the following categories:\n\n${this.categories.join("\n")}\n\n${this.outputFormat()}}`;
    },
    summary() {
      return `Categorized ${this.items.length} items into ${this.categories.length} categories`;
    },
    formatOutput({
      messages, response,
    }) {
      if (!messages || !response) {
        throw new Error("Invalid API output, please reach out to https://pipedream.com/support");
      }
      const responses = response.choices?.map(({ message }) => message.content);
      const categorizations = [];
      for (const response of responses) {
        try {
          categorizations.push(JSON.parse(response));
        } catch (err) {
          console.log("Failed to parse output, assistant returned malformed JSON");
        }
      }
      const output = {
        messages,
      };
      if (this.n > 1) {
        output.categorizations = categorizations;
      } else {
        output.categorizations = categorizations[0];
      }
      return output;
    },
  },
};
