// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/figma/scopes.yaml.
// scopes:
//   calls:
//     - call: POST /v1/files/{fileId}/comments (comment_id set when replying)
//       requires: [["file_comments:write"]]
//   option_props: [commentId]
//   requires: [["file_comments:write"]]
//   confidence: verified

import figmaApp from "../../figma.app.mjs";

export default {
  name: "Post a Comment",
  description: "Posts a comment to a file. [See the docs here](https://www.figma.com/developers/api#post-comments-endpoint)",
  key: "figma-post-a-comment",
  version: "0.0.6",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    figmaApp,
    projectId: {
      propDefinition: [
        figmaApp,
        "projectId",
      ],
    },
    fileId: {
      propDefinition: [
        figmaApp,
        "fileId",
      ],
    },
    message: {
      type: "string",
      label: "Message",
      description: "The text contents of the comment to post",
    },
    commentId: {
      propDefinition: [
        figmaApp,
        "commentId",
        ({ fileId }) => ({
          fileId,
        }),
      ],
    },
  },
  async run({ $ }) {
    const {
      fileId,
      message,
      commentId,
    } = this;

    const data = {
      message,
      comment_id: commentId,
    };
    const res = await this.figmaApp.postComment(fileId, data, $);

    $.export("$summary", "Comment successfully posted");
    return res;
  },
};
