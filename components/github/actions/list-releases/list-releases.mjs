// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /repos/{r}/releases
//       requires: [[repo]]
//   option_props: [repoFullname]
//   requires: [[repo]]
//   confidence: verified
//   notes: "Needs repo: 404 with every other configured scope. "
//   docs: ["https://docs.github.com/en/rest/releases/releases"]

import github from "../../github.app.mjs";

export default {
  key: "github-list-releases",
  name: "List Releases",
  description: "List releases for a repository [See the documentation](https://docs.github.com/en/rest/releases/releases?apiVersion=2022-11-28#list-releases)",
  version: "0.0.16",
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
  },
  async run({ $ }) {
    let page = 1;
    const perPage = 100;
    let allReleases = [];

    while (true) {
      const releases = await this.github.listReleases({
        repoFullname: this.repoFullname,
        perPage: perPage,
        page: page,
      });

      if (releases.length === 0) {
        break;
      }

      allReleases = allReleases.concat(releases);
      page += 1;
    }

    $.export("$summary", `Successfully retrieved ${allReleases.length} releases.`);

    return allReleases;
  },
};
