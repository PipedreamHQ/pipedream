import pulsepost from "../../pulsepost.app.mjs";

export default {
  key: "pulsepost-list-channels",
  name: "List Channels",
  description: "List the social channels connected in your PulsePost workspace. [See the documentation](https://nindzia.com/docs/api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    pulsepost,
  },
  async run({ $ }) {
    const channels = await this.pulsepost.listChannels({
      $,
    });
    $.export("$summary", `Successfully retrieved ${channels.length} channel${channels.length === 1
      ? ""
      : "s"}`);
    return channels;
  },
};
