// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /user/teams
//       requires: [["read:org", repo]]
//   requires: [["read:org", repo]]
//   confidence: verified
//   notes: 404 with none or read:user; 200 with only read:org and with only repo.
//   docs: ["https://docs.github.com/en/rest/teams/teams"]

import github from "../../github.app.mjs";

export default {
  key: "github-list-team-id-options",
  name: "List Team Id Options",
  description: "Retrieves available options for the Team Id field.",
  version: "0.0.4",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    github,
  },
  async run({ $ }) {
    const options = await github.propDefinitions.teamId.options.call(this.github);
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
