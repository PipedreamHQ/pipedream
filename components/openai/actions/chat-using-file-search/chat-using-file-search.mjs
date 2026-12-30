import openai from "../../openai.app.mjs";
import common from "../common/common.mjs";
import constants from "../../common/constants.mjs";

export default {
  ...common,
  name: "Chat using File Search",
  version: "0.1.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  key: "openai-chat-using-file-search",
  description: "Ask an OpenAI model a question and have it answer from the files in a vector store. Use it to search or question documents that were already uploaded. The vector store must exist and contain files: use **List Vector Stores** to find one, or **Create Vector Store** and **Create Vector Store File** to set one up. To search the web instead, use **Chat using Web Search**. Returns the API response; the answer is in the `message` item of `output`, after the `file_search_call` item. [See the documentation](https://platform.openai.com/docs/guides/tools-file-search)",
  type: "action",
  ai: "optimized",
  props: {
    openai,
    alert: {
      type: "alert",
      alertType: "info",
      content: "To use this action, you need to have set up a knowledge base in a vector store and uploaded files to it. [More infomation here](https://platform.openai.com/docs/guides/tools-file-search?lang=javascript#overview).",
    },
    modelId: {
      propDefinition: [
        openai,
        "chatCompletionModelId",
      ],
    },
    vectorStoreId: {
      propDefinition: [
        openai,
        "vectorStoreId",
      ],
      description: "The ID of the vector store to search, e.g. `vs_abc123`. Use **List Vector Stores** to find it. Only one vector store at a time.",
    },
    input: {
      type: "string",
      label: "Chat Input",
      description: "Text inputs to the model used to generate a response",
    },
    instructions: {
      type: "string",
      label: "Instructions",
      description: "Inserts a system (or developer) message as the first item in the model's context",
      optional: true,
    },
    includeSearchResults: {
      type: "boolean",
      label: "Include Search Results",
      description: "Include the search results in the response",
      default: false,
      optional: true,
    },
    maxNumResults: {
      type: "integer",
      label: "Max Number of Results",
      description: "Customize the number of results you want to retrieve from the vector store",
      optional: true,
    },
    metadataFiltering: {
      type: "boolean",
      label: "Metadata Filtering",
      description: "Not needed: set **Filters** directly. Kept so existing workflows keep working. Example: `false`.",
      optional: true,
    },
    previousResponseId: {
      type: "string",
      label: "Previous Response ID",
      description: "The unique ID of the previous response to the model. Use this to create multi-turn conversations",
      optional: true,
    },
    truncation: {
      type: "string",
      label: "Truncation",
      description: "Specifies the truncation mode for the response if it's larger than the context window size",
      optional: true,
      default: "auto",
      options: [
        "auto",
        "disabled",
      ],
    },
    responseFormat: {
      type: "string",
      label: "Response Format",
      description: "- **Text**: Returns unstructured text output.\n- **JSON Schema**: Enables you to define a [specific structure for the model's output using a JSON schema](https://platform.openai.com/docs/guides/structured-outputs?api-mode=responses).",
      options: [
        "text",
        "json_schema",
      ],
      default: "text",
      optional: true,
    },
    skipThisStep: {
      type: "boolean",
      label: "Skip This Step",
      description: "Pass in a boolean custom expression to skip this step's execution at runtime",
      optional: true,
      default: false,
    },
    reasoningEffort: {
      propDefinition: [
        openai,
        "reasoningEffort",
      ],
    },
    filters: {
      type: "object",
      label: "Filters",
      description: "Only search files whose metadata matches this filter. Example: `{\"type\":\"eq\",\"key\":\"region\",\"value\":\"us\"}`. [See the documentation](https://platform.openai.com/docs/guides/retrieval#attribute-filtering).",
      optional: true,
    },
    jsonSchema: {
      propDefinition: [
        openai,
        "jsonSchema",
      ],
    },
  },
  methods: {
    ...common.methods,
  },
  async run({ $ }) {
    if (this.skipThisStep) {
      $.export("$summary", "Step execution skipped");
      return;
    }

    const data = {
      model: this.modelId,
      input: this.input,
      instructions: this.instructions,
      previous_response_id: this.previousResponseId,
      truncation: this.truncation,
      tools: [
        {
          type: "file_search",
          vector_store_ids: [
            this.vectorStoreId,
          ],
          max_num_results: this.maxNumResults,
        },
      ],
    };

    if (this.includeSearchResults) {
      data.include = [
        "output[*].file_search_call.search_results",
      ];
    }

    if (this.filters) {
      data.tools[0].filters = this.filters;
    }

    if (this.openai.isReasoningModel(this.modelId) && this.reasoningEffort) {
      data.reasoning = {
        ...data.reasoning,
        effort: this.reasoningEffort,
      };
    }

    if (this.openai.isReasoningModel(this.modelId) && this.generateSummary) {
      data.reasoning = {
        ...data.reasoning,
        generate_summary: this.generateSummary,
      };
    }

    if (this.responseFormat === constants.CHAT_RESPONSE_FORMAT.JSON_SCHEMA.value) {
      try {
        data.text = {
          format: {
            type: this.responseFormat,
            ...JSON.parse(this.jsonSchema),
          },
        };
      } catch (error) {
        throw new Error("Invalid JSON format in the provided JSON Schema");
      }
    }

    const response = await this.openai.responses({
      $,
      data,
    });

    if (response) {
      $.export("$summary", `Successfully sent chat with id ${response.id}`);
      $.export("chat_responses", response.output);
    }

    return response;
  },
};
