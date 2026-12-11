import { ConfigurationError } from "@pipedream/platform";
import pulsepost from "../../pulsepost.app.mjs";

export default {
  key: "pulsepost-list-posts",
  name: "List Posts",
  description: "List drafts, scheduled, published and failed posts whose publish date is in a date range. [See the documentation](https://nindzia.com/docs/api)",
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
    startDate: {
      type: "string",
      label: "Start Date",
      description: "Start of the date range in ISO 8601 format (e.g. `2026-12-01T00:00:00Z`)",
    },
    endDate: {
      type: "string",
      label: "End Date",
      description: "End of the date range in ISO 8601 format (e.g. `2026-12-31T23:59:59Z`)",
    },
    channelId: {
      propDefinition: [
        pulsepost,
        "channelId",
      ],
    },
    state: {
      propDefinition: [
        pulsepost,
        "state",
      ],
    },
  },
  async run({ $ }) {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new ConfigurationError("Start Date and End Date must be valid ISO 8601 dates");
    }
    const posts = (await this.pulsepost.listPosts({
      $,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    })).filter((post) => (!this.channelId || post.channel_id === this.channelId)
      && (!this.state || post.state === this.state));
    $.export("$summary", `Successfully retrieved ${posts.length} post${posts.length === 1
      ? ""
      : "s"}`);
    return posts;
  },
};
