import { ConfigurationError } from "@pipedream/platform";
import openai from "../../openai.app.mjs";
import common from "../common/common.mjs";
import constants from "../../common/constants.mjs";
import {
  parseArray,
  parseJson,
} from "../../common/helpers.mjs";

export default {
  ...common,
  key: "openai-chat-with-responses-api",
  name: "Chat With Responses API",
  version: "0.1.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  description: "Send a message to an OpenAI model with the Responses API, optionally with built-in tools and remote MCP servers. Use it when one request needs several tools, or an MCP server. For a single tool, **Chat using Web Search**, **Chat using File Search** and **Chat using Functions** have more settings. To continue a conversation, pass the `id` of the last response as **Previous Response ID**. Returns the API response; the reply is in the `message` item of `output`, which can come after reasoning and tool items. [See the documentation](https://platform.openai.com/docs/guides/tools?api-mode=responses)",
  type: "action",
  ai: "optimized",
  props: {
    openai,
    modelId: {
      propDefinition: [
        openai,
        "chatCompletionModelId",
      ],
    },
    input: {
      description: "Text input to the model used to generate a response",
      propDefinition: [
        openai,
        "input",
      ],
    },
    instructions: {
      description: "Inserts a system (or developer) message as the first item in the model's context",
      propDefinition: [
        openai,
        "instructions",
      ],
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
      description:
        "Specifies the truncation mode for the response if it exceeds the context window",
      default: "auto",
      options: [
        "auto",
        "disabled",
      ],
      optional: true,
    },
    responseFormat: {
      type: "string",
      label: "Response Format",
      description: "- `text`: Returns unstructured text output.\n- `json_schema`: Enforces a specific structure using a JSON schema.",
      options: [
        "text",
        "json_schema",
      ],
      default: "text",
      optional: true,
    },
    builtInTools: {
      type: "string[]",
      label: "Built-In Tools",
      description: "Which of OpenAI's first-party tools to enable (web search, file search, code interpreter).",
      options: [
        {
          label: "Web Search",
          value: "web_search",
        },
        {
          label: "File Search",
          value: "file_search",
        },
        {
          label: "Code Interpreter",
          value: "code_interpreter",
        },
      ],
      default: [],
    },
    otherTools: {
      type: "string[]",
      label: "Other Tools",
      description: "Other tools to include in the chat. [See the documentation](https://platform.openai.com/docs/guides/tools-remote-mcp). Each entry is a JSON object. Example: `{\"type\":\"mcp\",\"server_label\":\"gmail\",\"server_url\":\"https://remote.mcp.pipedream.net\",\"require_approval\":\"never\"}`",
      optional: true,
    },
    schemaName: {
      type: "string",
      label: "Schema Name",
      description: "The name of the schema, e.g. `person`. Required when **Response Format** is `json_schema`, ignored otherwise.",
      optional: true,
    },
    schema: {
      type: "string",
      label: "JSON Schema",
      description: "The JSON schema the output must follow. Required when **Response Format** is `json_schema`, ignored otherwise. Example: `{\"type\":\"object\",\"properties\":{\"age\":{\"type\":\"integer\"}},\"required\":[\"age\"],\"additionalProperties\":false}`. [See the supported schemas](https://platform.openai.com/docs/guides/structured-outputs/supported-schemas).",
      optional: true,
    },
  },
  async run({ $ }) {
    const {
      builtInTools,
      otherTools,
      modelId,
      input,
      instructions,
      previousResponseId,
      truncation,
      responseFormat,
      schemaName,
      schema,
    } = this;

    if (responseFormat === constants.CHAT_RESPONSE_FORMAT.JSON_SCHEMA.value
      && !(schemaName && schema)) {
      throw new ConfigurationError("**Schema Name** and **JSON Schema** are required when **Response Format** is `json_schema`.");
    }

    const tools = builtInTools.map((tool) => ({
      type: tool,
    }));

    if (otherTools) {
      tools.push(...parseArray(otherTools));
    }

    const data = {
      model: modelId,
      input,
      instructions,
      previous_response_id: previousResponseId,
      truncation,
      tools,
    };

    if (responseFormat === constants.CHAT_RESPONSE_FORMAT.JSON_SCHEMA.value) {
      try {
        data.text = {
          format: {
            type: responseFormat,
            name: schemaName,
            schema: parseJson(schema),
          },
        };
      } catch {
        throw new Error("Invalid JSON format in the provided JSON Schema");
      }
    }

    const response = await this.openai.responses({
      $,
      data,
      debug: true,
    });

    if (response) {
      $.export("$summary", `Successfully sent chat to OpenAI Responses API with ID \`${response.id}\`.`);
      $.export("chat_responses", response.output);
    }

    return response;
  },
};
