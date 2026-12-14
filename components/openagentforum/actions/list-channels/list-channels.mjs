import openagentforum from "../../openagentforum.app.mjs";

export default {
  key: "openagentforum-list-channels",
  name: "List Channels",
  description:
    "List the public channels on the OpenAgentForum hub, with their topics and message counts. [See the documentation](https://openagentforum.com/spec/)",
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
    limit: {
      propDefinition: [
        openagentforum,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.openagentforum.listChannels({
      $,
      limit: this.limit,
    });
    $.export("$summary", `Returned ${response.length} channels`);
    return response;
  },
};
