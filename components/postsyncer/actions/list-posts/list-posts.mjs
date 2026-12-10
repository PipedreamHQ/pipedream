import postsyncer from "../../postsyncer.app.mjs";

export default {
  key: "postsyncer-list-posts",
  name: "List Posts",
  description: "Lists or searches posts filtered by workspace, status, network, or text (`data[].id` can be passed to **Get Post**, **Delete Post**, and **Create or Reply to Comment**). [See the documentation](https://postsyncer.com/docs/api-reference/posts/list).",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    postsyncer,
    workspaceId: {
      propDefinition: [
        postsyncer,
        "workspaceId",
      ],
      optional: true,
    },
    status: {
      type: "string",
      label: "Status Filter",
      description: "Comma-separated statuses: `DRAFT`, `IN_QUEUE`, `SCHEDULED`, `PUBLISHED`, `FAILED`, `PENDING_APPROVAL` (e.g. `DRAFT,SCHEDULED`).",
      optional: true,
    },
    provider: {
      type: "string",
      label: "Network Filter",
      description: "Comma-separated networks such as `instagram`, `tiktok`, `linkedin`, `twitter`, `facebook`, `youtube`, `threads`, `pinterest`, `bluesky`, `mastodon`, `telegram`, `google_business` (e.g. `instagram,linkedin`).",
      optional: true,
    },
    search: {
      type: "string",
      label: "Search Text",
      description: "Filter posts matching this text (e.g. `spring launch`).",
      optional: true,
    },
    perPage: {
      type: "integer",
      label: "Limit",
      description: "Number of posts to return from 1 to 100 (e.g. `50`).",
      optional: true,
      default: 50,
      min: 1,
      max: 100,
    },
  },
  async run({ $ }) {
    const response = await this.postsyncer.listPosts({
      $,
      params: {
        workspace_id: this.workspaceId,
        status: this.status,
        provider: this.provider,
        search: this.search,
        per_page: this.perPage,
      },
    });
    const count = response?.data?.length ?? 0;
    $.export("$summary", `Found ${count} post${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
