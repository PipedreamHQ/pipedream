import openai from "../../openai.app.mjs";
import common from "../common/common.mjs";
import constants from "../../common/constants.mjs";
import { WEB_SEARCH_CHAT_MODELS } from "../../common/models.mjs";

export default {
  ...common,
  name: "Chat using Web Search",
  version: "0.1.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  key: "openai-chat-using-web-search",
  description: "Ask an OpenAI model a question and let it search the web before it answers. Use it for current events, prices, or anything newer than the model's training data. To answer from uploaded files, use **Chat using File Search**; for questions that don't need the web, use **Chat**. Set **City**, **Region**, **Country** or **Timezone** to get local results. Returns the API response; the answer and its source links are in the `message` item of `output`, after the `web_search_call` items. [See the documentation](https://platform.openai.com/docs/guides/tools-web-search)",
  type: "action",
  ai: "optimized",
  props: {
    openai,
    modelId: {
      type: "string",
      label: "Model",
      description: "Model used to generate the response",
      default: WEB_SEARCH_CHAT_MODELS[0],
      options: WEB_SEARCH_CHAT_MODELS,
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
    userLocation: {
      type: "string[]",
      label: "User Location",
      description: "Not needed: set **City**, **Region**, **Country** or **Timezone** directly. Kept so existing workflows keep working. Example: `[\"City\",\"Country\"]`.",
      optional: true,
      options: [
        "City",
        "Region",
        "Country",
        "Timezone",
      ],
    },
    searchContextSize: {
      type: "string",
      label: "Search Context Size",
      description: "Determines the amount of context to use during the web search",
      optional: true,
      default: "medium",
      options: [
        "low",
        "medium",
        "high",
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
    city: {
      type: "string",
      label: "City",
      description: "The user's city, e.g. `San Francisco`",
      optional: true,
    },
    region: {
      type: "string",
      label: "Region",
      description: "The user's region or state, e.g. `California`",
      optional: true,
    },
    country: {
      type: "string",
      label: "Country",
      description: "The user's two-letter [ISO country code](https://en.wikipedia.org/wiki/ISO_3166-1), e.g. `US`",
      optional: true,
    },
    timezone: {
      type: "string",
      label: "Timezone",
      description: "The user's [IANA timezone](https://timeapi.io/documentation/iana-timezones), e.g. `America/Los_Angeles`",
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
          type: "web_search",
          user_location: {
            type: "approximate",
            city: this.city,
            country: this.country,
            region: this.region,
            timezone: this.timezone,
          },
          search_context_size: this.searchContextSize,
        },
      ],
    };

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
