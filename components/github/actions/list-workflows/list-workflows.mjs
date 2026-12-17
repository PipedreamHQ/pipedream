// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/github/scopes.yaml.
// scopes:
//   calls:
//     - call: GET /repos/{r}/actions/workflows
//       requires: [[repo]]
//   requires: [[repo]]
//   confidence: verified

import github from "../../github.app.mjs";

export default {
  key: "github-list-workflows",
  name: "List Workflows",
  description: "List the GitHub Actions workflows defined in a repository. Returns each workflow's `id`, `name`, `path` (e.g. `.github/workflows/ci.yml`), and `state`. Use this to discover the workflow file name or ID needed by **Run Workflow**. Provide the repository as an `owner/repo` string. [See the documentation](https://docs.github.com/en/rest/actions/workflows#list-repository-workflows)",
  version: "0.0.3",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    github,
    repoFullname: {
      propDefinition: [
        github,
        "repoFullnameStatic",
      ],
    },
    maxResults: {
      propDefinition: [
        github,
        "maxResults",
      ],
    },
  },
  async run({ $ }) {
    const repoFullname = await this.github._resolveRepoFullname(this.repoFullname);

    let page = 1;
    const perPage = 100;
    let workflows = [];

    while (workflows.length < this.maxResults) {
      const { workflows: batch } = await this.github.listWorkflows({
        repoFullname,
        perPage,
        page,
      });

      if (!batch?.length) {
        break;
      }

      workflows = workflows.concat(batch);

      if (batch.length < perPage) {
        break;
      }
      page += 1;
    }

    workflows = workflows.slice(0, this.maxResults);

    $.export("$summary", `Retrieved ${workflows.length} workflow(s)`);

    return workflows;
  },
};
