// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: POST /graphql (organization.projectV2.field, name Status)
//       requires: [[project]]
//     - call: POST /graphql (repository.projectV2.field, when repo is set)
//       requires: [[project]]
//   requires: [[project]]
//   conditions:
//     - when: repo is set and the repository is private
//       requires: [[project], [repo]]
//       confidence: verified
//       notes: Same result as list-project-items.
//   confidence: verified
//   notes: Org projects worked with only project; repo alone failed with INSUFFICIENT_SCOPES.
//   docs: ["https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-api-to-manage-projects"]

import github from "../../github.app.mjs";

export default {
  key: "github-list-project-statuses",
  name: "List Project Statuses",
  description: "List the options of a Project (V2) Status field (e.g. `Todo`, `In Progress`, `Done`), returning each option's name and id. Use this to discover the valid status values for a project before calling **Update Project (V2) Item Status**. Get the project number from **List Projects**. Discover organization logins with **List Organizations**. [See the documentation](https://docs.github.com/en/graphql/reference/projects#object-projectv2singleselectfield)",
  version: "0.0.2",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    github,
    owner: {
      propDefinition: [
        github,
        "projectOwnerStatic",
      ],
    },
    repo: {
      propDefinition: [
        github,
        "projectRepoStatic",
      ],
    },
    project: {
      propDefinition: [
        github,
        "projectNumberStatic",
      ],
    },
  },
  async run({ $ }) {
    const {
      github, owner: repoOwner, repo: repoName, project,
    } = this;

    // queries the project's ProjectV2SingleSelectField (Status field)
    const field = await github.getProjectV2StatusField({
      repoOwner,
      repoName,
      project,
    });

    const options = field?.options ?? [];

    $.export("$summary", `Found ${options.length} status option(s) for project #${project}`);

    return options;
  },
};
