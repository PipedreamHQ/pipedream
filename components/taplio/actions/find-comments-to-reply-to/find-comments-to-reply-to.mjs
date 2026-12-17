import { ConfigurationError } from "@pipedream/platform";
import taplio from "../../taplio.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "taplio-find-comments-to-reply-to",
  name: "Find Comments to Reply To",
  description: "Finds comments on LinkedIn posts that are still worth a reply. The user's own comments and the ones already answered are left out. Requires the Growth plan or above. [See the documentation](https://api.taplio.com/#tag/Engagement/paths/~1v1~1engagement~1comments/get)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    taplio,
    postIds: {
      type: "string[]",
      label: "Posts",
      description: "1 to 10 LinkedIn post URLs or URNs. Use **Find Posts to Comment On** with **Source** set to the user's own recent posts to get them.",
    },
    limit: {
      propDefinition: [
        taplio,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const postIds = utils.parseList(this.postIds);
    if (!postIds.length || postIds.length > 10) {
      throw new ConfigurationError("Provide between 1 and 10 posts.");
    }
    const results = [];
    for await (const comment of this.taplio.paginate({
      fn: this.taplio.listCommentsToReply,
      args: {
        $,
        params: {
          post_ids: postIds.join(","),
          limit: this.limit,
        },
      },
      max: this.limit,
    })) {
      results.push(comment);
    }
    $.export("$summary", `Found ${results.length} comment${results.length === 1
      ? ""
      : "s"} to reply to`);
    return results;
  },
};
