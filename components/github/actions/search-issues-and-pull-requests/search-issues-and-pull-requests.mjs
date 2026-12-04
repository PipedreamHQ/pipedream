// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /search/issues
//       requires: [[repo]]
//   requires: [[repo]]
//   confidence: verified
//   notes: "With repo, a repo: qualifier on the private repo returned results (13); with none it returned 422 (repo not visible). Public repo searches work with no scope."
//   docs: ["https://docs.github.com/en/rest/search/search"]

import github from "../../github.app.mjs";

export default {
  key: "github-search-issues-and-pull-requests",
  name: "Search Issues and Pull Requests",
  description: "Search issues and pull requests across GitHub using the issues-search query DSL. This is the escape hatch for finding items by keyword, state, label, author, or assignee when you don't already know the issue/PR number. "
    + "Build the `query` from space-separated qualifiers: `repo:owner/name` to scope to one repo (a bare `repo:name` with no owner is auto-resolved to your own account), `is:issue`/`is:pr`, `is:open`/`is:closed`, `label:bug`, `author:octocat`, `assignee:octocat`, `in:title`/`in:body`, and free-text keywords. "
    + "Example: `repo:PipedreamHQ/pipedream is:issue is:open label:bug raptor`. "
    + "Returns matching items (each with `number`, `title`, `state`, `labels`, `html_url`); feed a result's `number` into **Get Issue**, **Get Pull Request**, or **Create Issue Comment**. [See the query syntax](https://docs.github.com/en/search-github/searching-on-github/searching-issues-and-pull-requests)",
  version: "0.3.3",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    github,
    query: {
      label: "Query",
      description: "The search query built from keywords and qualifiers. Example: `repo:PipedreamHQ/pipedream is:pr is:open sort:updated-desc`. [See the documentation](https://docs.github.com/en/search-github/searching-on-github/searching-issues-and-pull-requests) for the full qualifier list.",
      type: "string",
    },
    maxResults: {
      propDefinition: [
        github,
        "maxResults",
      ],
      label: "Maximum Results",
      description: "The maximum number of items to retrieve. Defaults to `30`.",
      default: 30,
    },
  },
  async run({ $ }) {
    const query = await this.github._resolveSearchQuery(this.query);
    const response = await this.github.searchIssueAndPullRequests({
      query,
      maxResults: this.maxResults,
    });
    $.export("$summary", `Successfully fetched ${response.length} item${response.length === 1
      ? ""
      : "s"}`);
    return response;
  },
};
