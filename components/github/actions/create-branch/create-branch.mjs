// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /repos/{r}/git/ref/heads/{base}
//       requires: [[repo]]
//     - call: POST /repos/{r}/git/refs
//       requires: [[repo]]
//     - call: GET /repos/{r} (when no source branch)
//       requires: [[repo]]
//   requires: [[repo]]
//   confidence: verified
//   notes: "Needs repo: 404 with every other configured scope. Branch created and removed on a private repo."
//   docs: ["https://docs.github.com/en/rest/git/refs"]

import github from "../../github.app.mjs";

export default {
  key: "github-create-branch",
  name: "Create Branch",
  description: "Create a new branch in a repository, pointing at the tip of a source branch. Provide the repository as an `owner/repo` string, the new `branchName`, and optionally the `sourceBranch` to branch from (defaults to the repository's default branch). Use **Create or Update File Contents** to add commits to the new branch, then **Create Pull Request** to open a PR. [See the documentation](https://docs.github.com/en/rest/git/refs#create-a-reference)",
  version: "1.0.2",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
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
    branchName: {
      label: "Branch Name",
      description: "The name of the new branch to create, e.g. `feature/new-paddock`.",
      type: "string",
    },
    sourceBranch: {
      label: "Source Branch",
      description: "The existing branch to create the new branch from. Defaults to the repository's default branch (usually `main` or `master`).",
      type: "string",
      optional: true,
    },
  },
  async run({ $ }) {
    const repoFullname = await this.github._resolveRepoFullname(this.repoFullname);

    const sourceBranch = this.sourceBranch
      ?? (await this.github.getRepo({
        repoFullname,
      })).default_branch;

    const ref = await this.github.getRef({
      repoFullname,
      ref: `heads/${sourceBranch}`,
    });

    const response = await this.github.createBranch({
      repoFullname,
      data: {
        ref: `refs/heads/${this.branchName}`,
        sha: ref.object.sha,
      },
    });

    $.export("$summary", `Successfully created branch \`${this.branchName}\` from \`${sourceBranch}\``);

    return response;
  },
};
