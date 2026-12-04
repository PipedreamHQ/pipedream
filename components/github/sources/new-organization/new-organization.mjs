// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/github/scopes.yaml.
// scopes:
//   calls:
//     - call: GET /user/orgs (timer)
//       requires: [["read:org", repo]]
//   requires: [["read:org", repo]]
//   confidence: verified

import common from "../common/common-polling.mjs";

export default {
  ...common,
  key: "github-new-organization",
  name: "New Organization",
  description: "Emit new event when the authenticated user is added to a new organization. [See the documentation](https://docs.github.com/en/rest/orgs/orgs?apiVersion=20.2.71-28#list-organizations-for-the-authenticated-user)",
  version: "0.2.10",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    async getItems() {
      return this.github.getOrganizations();
    },
    getItemMetadata(item) {
      return {
        summary: `New organization: "${item.login}"`,
        ts: Date.now(),
      };
    },
  },
};
