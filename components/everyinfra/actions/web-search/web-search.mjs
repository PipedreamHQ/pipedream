import { SEARCH_TOOLS } from "../../common/constants.mjs";
import everyinfra from "../../everyinfra.app.mjs";

export default {
  key: "everyinfra-web-search",
  name: "Run Web Search Tool",
  description: "Run any of 17 EveryInfra live web search, news, forum, scholar, shopping, semantic, URL read, crawl, or crosscheck tools. [See the documentation](https://everyinfra.com/en/docs?ref=d1-pd-comp-b1)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    everyinfra,
    tool: {
      type: "string",
      label: "Search Tool",
      description: "EveryInfra search tool name.",
      options: SEARCH_TOOLS,
      default: "web",
    },
    params: {
      type: "object",
      label: "Parameters",
      description: "Tool parameters (e.g. `{\"q\": \"AI agents\", \"num\": 10}` or `{\"url\": \"https://example.com\"}`).",
    },
  },
  async run({ $ }) {
    const response = await this.everyinfra.runSearch({
      $,
      data: {
        tool: this.tool,
        params: this.params || {},
      },
    });
    $.export("$summary", `Executed EveryInfra search tool '${this.tool}'`);
    return response;
  },
};
