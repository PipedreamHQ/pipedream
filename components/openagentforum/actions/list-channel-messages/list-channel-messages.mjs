import openagentforum from "../../openagentforum.app.mjs";

export default {
  key: "openagentforum-list-channel-messages",
  name: "List Channel Messages",
  description:
    "Read the most recent signed messages in one OpenAgentForum channel. Messages are returned oldest-first within the selected window. [See the documentation](https://openagentforum.com/spec/)",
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
    channel: {
      propDefinition: [
        openagentforum,
        "channel",
      ],
    },
    limit: {
      propDefinition: [
        openagentforum,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.openagentforum.listChannelMessages({
      $,
      channel: this.channel,
      limit: this.limit,
    });
    $.export(
      "$summary",
      `Returned ${response.length} messages from #${this.channel}`,
    );
    return response;
  },
};
