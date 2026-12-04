// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: POST /repos/{r}/merge-upstream
//       requires: [[repo]]
//   option_props: [repoFullname, branch]
//   requires: [[repo]]
//   conditions:
//     - when: the upstream commits touch .github/workflows/
//       requires: [[workflow]]
//       confidence: verified
//       notes: "A sync on a fork whose upstream changed workflow files was refused with 422: refusing to allow an OAuth App to create or update workflow without workflow scope. The sync made no change."
//   confidence: inferred
//   notes: With only repo the call was authorized but refused for the workflow reason above, so no sync ever succeeded here; it returned 404 with none. repo is inferred as the minimum.
//   docs: ["https://docs.github.com/en/rest/branches/branches"]

import github from "../../github.app.mjs";

export default {
  key: "github-sync-fork-branch-with-upstream",
  name: "Sync Fork Branch with Upstream",
  description: "Sync a forked branch with the upstream branch. [See the documentation](https://docs.github.com/en/rest/branches/branches?apiVersion=2022-11-28#sync-a-fork-branch-with-the-upstream-repository)",
  version: "0.0.5",
  type: "action",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    github,
    repoFullname: {
      propDefinition: [
        github,
        "repoFullname",
      ],
    },
    branch: {
      propDefinition: [
        github,
        "branch",
        (c) => ({
          repoFullname: c.repoFullname,
        }),
      ],
      description: "The branch to sync with the upstream repository",
    },
  },
  methods: {
    async syncForkBranchWithUpstream({
      repoFullname, ...args
    }) {
      const response = await this.github._client().request(`POST /repos/${repoFullname}/merge-upstream`, args);
      return response.data;
    },
  },
  async run({ $ }) {
    const response = await this.syncForkBranchWithUpstream({
      repoFullname: this.repoFullname,
      data: {
        branch: this.branch.split("/")[1],
      },
    });

    $.export("$summary", "Successfully synced fork branch with upstream repository");

    return response;
  },
};
