import usenadia from "../../usenadia.app.mjs";
import { toIsoDate } from "../../common/utils.mjs";

const DAY_MS = 24 * 60 * 60 * 1000;

export default {
  key: "usenadia-list-posts",
  name: "List Posts",
  description: "List the posts of a date range (scheduled, published, in error...), optionally for one workspace or one channel. [See the documentation](https://usenadia.com/docs/public-api/posts/overview#list-posts)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    usenadia,
    startDate: {
      type: "string",
      label: "Start Date",
      description: "Beginning of the range, ISO 8601 (for example `2027-01-01T00:00:00Z`). Defaults to 30 days ago.",
      optional: true,
    },
    endDate: {
      type: "string",
      label: "End Date",
      description: "End of the range, ISO 8601 (for example `2027-01-31T23:59:59Z`). Defaults to now.",
      optional: true,
    },
    workspaceId: {
      propDefinition: [
        usenadia,
        "workspaceId",
      ],
      description: "Only the posts of the channels of this workspace",
    },
    channelId: {
      propDefinition: [
        usenadia,
        "channelId",
        (c) => ({
          workspaceId: c.workspaceId,
        }),
      ],
      description: "Only the posts of this channel",
      optional: true,
    },
  },
  async run({ $ }) {
    const now = Date.now();
    const startDate = this.startDate
      ? toIsoDate(this.startDate, "Start Date")
      : new Date(now - 30 * DAY_MS).toISOString();
    const endDate = this.endDate
      ? toIsoDate(this.endDate, "End Date")
      : new Date(now).toISOString();

    const { posts = [] } = await this.usenadia.listPosts({
      $,
      params: {
        startDate,
        endDate,
        workspace: this.workspaceId || undefined,
        integration: this.channelId || undefined,
      },
    });
    $.export("$summary", `Successfully retrieved ${posts.length} post${posts.length === 1
      ? ""
      : "s"}`);
    return posts;
  },
};
