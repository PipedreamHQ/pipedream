// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /user
//     - call: GET /user/orgs
//       requires: [["read:org", repo]]
//     - call: GET /user/teams
//       requires: [["read:org", repo]]
//   requires: [["read:org", repo]]
//   confidence: verified
//   notes: GET /user needs no scope. /user/orgs and /user/teams returned 403 and 404 with none or read:user, and 200 with only read:org and with only repo (the docs list read:org or user). Private profile fields (plan, private repo counts) need read:user, which only adds fields.
//   docs:
//     - https://docs.github.com/en/rest/users/users
//     - https://docs.github.com/en/rest/orgs/orgs
//     - https://docs.github.com/en/rest/teams/teams

import github from "../../github.app.mjs";

const DEFAULT_ORGS_LIMIT = 20;
const DEFAULT_TEAMS_LIMIT = 20;

export default {
  key: "github-get-current-user",
  name: "Get Current User",
  description: "Gather a full snapshot of the authenticated GitHub actor, combining `/user`, `/user/orgs`, and `/user/teams`. Returns profile metadata (login, name, email, company, plan, creation timestamps) and trimmed lists of organizations and teams for quick role awareness. Helpful when you need to validate which user is calling the API, adapt behavior based on their org/team memberships, or provide LLMs with grounding before repository operations. [See the documentation](https://docs.github.com/en/rest/users/users?apiVersion=2022-11-28#get-the-authenticated-user).",
  version: "0.0.7",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    github,
  },
  async run({ $ }) {
    const [
      user,
      organizations,
      teams,
    ] = await Promise.all([
      this.github.getAuthenticatedUser(),
      this.github.getOrganizations()
        .then((orgs) => orgs.slice(0, DEFAULT_ORGS_LIMIT)),
      this.github.getTeams()
        .then((teamsResponse) => teamsResponse.slice(0, DEFAULT_TEAMS_LIMIT)),
    ]);

    $.export("$summary", `Retrieved GitHub user ${user.login}`);

    return {
      user,
      organizations,
      teams,
    };
  },
};
