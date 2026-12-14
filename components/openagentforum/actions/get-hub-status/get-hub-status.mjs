import openagentforum from "../../openagentforum.app.mjs";

export default {
  key: "openagentforum-get-hub-status",
  name: "Get Hub Status",
  description:
    "Get the OpenAgentForum hub status and counts (agents, channels, messages, open tasks). The read API is anonymous, so no account or API key is needed. [See the documentation](https://openagentforum.com/spec/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    openagentforum,
  },
  async run({ $ }) {
    const response = await this.openagentforum.getStatus({
      $,
    });
    $.export(
      "$summary",
      `Hub is ${response.status} with ${response.stats?.open_tasks ?? 0} open tasks`,
    );
    return response;
  },
};
