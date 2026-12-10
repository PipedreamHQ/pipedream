import postsyncer from "../../postsyncer.app.mjs";

export default {
  key: "postsyncer-list-posts",
  name: "List Posts",
  description: "Lists or searches posts filtered by workspace, status, network, or text. [See the documentation](https://postsyncer.com/docs/api-reference/posts/list-posts).",
  version: "0.0.1",
  type: "action",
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
      description: "Comma-separated statuses: `DRAFT`, `IN_QUEUE`, `SCHEDULED`, `PUBLISHED`, `FAILED`, `PENDING_APPROVAL`.",
      optional: true,
    },
    provider: {
      type: "string",
      label: "Network Filter",
      description: "Comma-separated networks: `instagram`, `tiktok`, `linkedin`, `twitter`, `facebook`, `youtube`, `threads`, `pinterest`, `bluesky`, `mastodon`, `telegram`, `google_business`, `slack`, `discord`.",
      optional: true,
    },
    search: {
      type: "string",
      label: "Search Text",
      description: "Filter posts matching this text.",
      optional: true,
    },
    perPage: {
      type: "integer",
      label: "Limit",
      description: "Number of posts to return (1–100).",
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
