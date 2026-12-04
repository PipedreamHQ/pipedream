// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /repos/{r}/issues/{n}
//       requires: [[repo]]
//   option_props: [repoFullname, issueNumber]
//   requires: [[repo]]
//   confidence: verified
//   notes: "Needs repo: 404 with every other configured scope. "
//   docs: ["https://docs.github.com/en/rest/issues/issues"]

import github from "../../github.app.mjs";

export default {
  key: "github-get-issue-assignees",
  name: "Get Issue Assignees",
  description: "Get assignees for an issue in a GitHub repo. [See the documentation](https://docs.github.com/en/rest/issues/issues#get-an-issue)",
  version: "0.0.29",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    github,
    repoFullname: {
      propDefinition: [
        github,
        "repoFullname",
      ],
    },
    issueNumber: {
      label: "Issue Number",
      description: "The number that identifies the issue.",
      type: "integer",
      propDefinition: [
        github,
        "issueNumber",
        (c) => ({
          repoFullname: c.repoFullname,
        }),
      ],
    },
  },
  async run({ $ }) {
    const issue = await this.github.getIssue({
      repoFullname: this.repoFullname,
      issueNumber: this.issueNumber,
    });

    $.export("$summary", "Successfully found issue.");
    $.export("issue", issue);

    return issue.assignees.map((assignee) => assignee.login);
  },
};
