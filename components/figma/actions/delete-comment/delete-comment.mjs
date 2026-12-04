// # Scopes (INTC-482). App-level scope data is in components/figma/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: DELETE /v1/files/{fileId}/comments/{commentId}
//       requires: [["file_comments:write"]]
//   option_props: [commentId]
//   requires: [["file_comments:write"]]
//   confidence: verified
//   notes: Succeeded with only file_comments:write; 403 with only file_comments:read. Figma allows only the author to delete a comment; both deletes here were of the same user's own comments. The commentId dropdown adds file_comments:read (see options).
//   docs: ["https://developers.figma.com/docs/rest-api/comments-endpoints/"]

import figmaApp from "../../figma.app.mjs";

export default {
  name: "Delete a Comment",
  description: "Delete a comment to a file. [See the docs here](https://www.figma.com/developers/api#delete-comments-endpoint)",
  key: "figma-delete-comment",
  version: "0.0.6",
  annotations: {
    destructiveHint: true,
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
      commentId,
    } = this;

    const res = await this.figmaApp.deleteComment(fileId, commentId, $);

    $.export("$summary", "Comment successfully deleted");
    return res;
  },
};
