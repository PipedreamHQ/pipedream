// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: PATCH /gists/{id}
//       requires: [[gist]]
//   option_props: [gistId]
//   requires: [[gist]]
//   confidence: verified
//   notes: Succeeded with only gist.
//   docs: ["https://docs.github.com/en/rest/gists/gists"]

import github from "../../github.app.mjs";
import utils from "../../actions/common/utils.mjs";
import { ConfigurationError } from "@pipedream/platform";

export default {
  key: "github-update-gist",
  name: "Update Gist",
  description: "Allows you to update a gist's description and to update, delete, or rename gist files. [See the documentation](https://docs.github.com/en/rest/gists/gists?apiVersion=2022-11-28#update-a-gist)",
  version: "0.0.18",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    github,
    infoAlert: {
      type: "alert",
      alertType: "info",
      content: "Files from the previous version of the gist that aren't explicitly changed during an edit are unchanged. At least one of description or files is required.",
    },
    gistId: {
      propDefinition: [
        github,
        "gistId",
      ],
    },
    description: {
      label: "Description",
      description: "The description of the gist",
      type: "string",
      optional: true,
    },
    files: {
      label: "Files",
      description: "The gist files to be updated, renamed, or deleted. Each key must match the current filename (including extension) of the targeted gist file. For example: `hello.py`. To delete a file, set the whole file to null. For example: `hello.py : null`",
      type: "object",
      optional: true,
    },
  },
  async run({ $ }) {
    if (!this.description && !this.files) {
      throw new ConfigurationError("At least one of description or files is required.");
    }

    const res = await this.github.updateGist(this.gistId, {
      description: this.description,
      files: utils.convertFiles(this.files),
    });

    $.export("$summary", `Successfully updated gist with ID "${res.id}".`);
    return res;
  },
};
