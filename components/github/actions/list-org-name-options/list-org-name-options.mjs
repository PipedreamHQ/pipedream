// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /user/orgs
//       requires: [["read:org", repo]]
//   requires: [["read:org", repo]]
//   confidence: verified
//   notes: 403 with none or read:user; 200 with only read:org and with only repo.
//   docs: ["https://docs.github.com/en/rest/orgs/orgs"]

import github from "../../github.app.mjs";

export default {
  key: "github-list-org-name-options",
  name: "List Organization Options",
  description: "Retrieves available options for the Organization field.",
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
    const options = await github.propDefinitions.orgName.options.call(this.github);
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
