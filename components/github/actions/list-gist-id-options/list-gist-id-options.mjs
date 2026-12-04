// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /gists
//       requires: [[gist]]
//   requires: [[gist]]
//   confidence: verified
//   notes: "Works with no scope but then lists only public gists: a secret gist appeared in GET /gists only with gist (not with none or repo). The list is therefore incomplete, not an error, without gist."
//   docs: ["https://docs.github.com/en/rest/gists/gists"]

import github from "../../github.app.mjs";

export default {
  key: "github-list-gist-id-options",
  name: "List Gist Id Options",
  description: "Retrieves available options for the Gist Id field.",
  version: "0.0.4",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    github,
    page: {
      type: "integer",
      label: "Page",
      description: "The page of results to retrieve.",
      min: 0,
      default: 0,
    },
  },
  async run({ $ }) {
    const options = await github.propDefinitions.gistId.options.call(this.github, {
      page: this.page,
    });
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
