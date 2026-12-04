// # Scopes (INTC-482). App-level scope data is in components/figma/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /v1/files/{fileId}/comments
//       requires: [["file_comments:read"]]
//   requires: [["file_comments:read"]]
//   confidence: verified
//   notes: 200 with only file_comments:read (the test file had no comments, so no comment bodies were read; the full-scope account listed 2). 403 with only file_comments:write, only webhooks:write and only current_user:read. The file ID must be one the user can open.
//   docs: ["https://developers.figma.com/docs/rest-api/comments-endpoints/"]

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
