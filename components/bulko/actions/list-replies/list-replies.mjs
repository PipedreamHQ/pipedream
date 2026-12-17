import bulko from "../../bulko.app.mjs";

export default {
  key: "bulko-list-replies",
  name: "List Replies",
  description: "List replies and bounce notices received for your campaigns, newest first. [See the documentation](https://bulko.io/api/v1/openapi.yaml)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    bulko,
    status: {
      propDefinition: [
        bulko,
        "replyStatus",
      ],
    },
    maxResults: {
      propDefinition: [
        bulko,
        "maxResults",
      ],
    },
  },
  async run({ $ }) {
    const replies = [];
    const stream = this.bulko.paginateReplies({
      $,
      params: {
        status: this.status,
      },
      maxResults: this.maxResults,
    });
    for await (const reply of stream) {
      replies.push(reply);
    }
    $.export("$summary", `Retrieved ${replies.length} ${replies.length === 1
      ? "reply"
      : "replies"}`);
    return replies;
  },
};
