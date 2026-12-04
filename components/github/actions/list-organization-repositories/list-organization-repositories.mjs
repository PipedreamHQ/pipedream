// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /orgs/{org}/repos
//       requires: [[repo]]
//   option_props: [orgName]
//   requires: [[repo]]
//   confidence: verified
//   notes: With only read:org (or none) the call returns 200 but only public repos (0 in the test org, whose only repo is private); repo returned the private one. The org dropdown needs read:org or repo.
//   docs: ["https://docs.github.com/en/rest/repos/repos"]

import github from "../../github.app.mjs";

export default {
  key: "github-list-organization-repositories",
  name: "List Organization Repositories",
  description: "List repositories for an organization. [See the documentation](https://docs.github.com/en/rest/repos/repos?apiVersion=2026-03-10#list-organization-repositories)",
  version: "0.0.4",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    github,
    org: {
      propDefinition: [
        github,
        "orgName",
      ],
    },
    type: {
      type: "string",
      label: "Type",
      description: "Limit results to repositories of the specified type",
      options: [
        "all",
        "public",
        "private",
        "forks",
        "sources",
        "member",
      ],
      optional: true,
    },
    sort: {
      type: "string",
      label: "Sort",
      description: "The field to sort the results by",
      options: [
        "created",
        "updated",
        "pushed",
        "full_name",
      ],
      optional: true,
    },
    direction: {
      type: "string",
      label: "Direction",
      description: "The direction to sort the results by",
      options: [
        "asc",
        "desc",
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    const repositories = await this.github.getOrgRepos({
      org: this.org,
      type: this.type,
      sort: this.sort,
      direction: this.direction,
    });

    $.export("$summary", `Successfully listed ${repositories.length} repositor${repositories.length === 1
      ? "y"
      : "ies"}`);

    return repositories;
  },
};
