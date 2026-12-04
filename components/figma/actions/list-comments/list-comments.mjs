// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/figma/scopes.yaml.
// scopes:
//   calls:
//     - call: GET /v1/files/{fileId}/comments
//       requires: [["file_comments:read"]]
//   requires: [["file_comments:read"]]
//   confidence: verified

import figmaApp from "../../figma.app.mjs";

export default {
  name: "List Comments",
  description: "Lists all comments left on a file. [See the docs here](https://www.figma.com/developers/api#get-comments-endpoint)",
  key: "figma-list-comments",
  version: "0.0.6",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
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
  },
  async run({ $ }) {
    const { fileId } = this;

    const comments = await this.figmaApp.listFileComments(fileId, $);

    if (comments.length > 0) {
      $.export("$summary", `Successfully fetched ${comments.length} comment(s)`);
    } else {
      $.export("$summary", "No comments fetched");
    }
    return comments;
  },
};
