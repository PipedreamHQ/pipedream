// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/github/scopes.yaml.
// scopes:
//   calls:
//     - call: GET /gists (timer)
//       requires: [[gist]]
//   requires: [[gist]]
//   confidence: verified

import common from "../common/common-polling.mjs";

export default {
  ...common,
  key: "github-new-gist",
  name: "New Gist",
  description: "Emit new events when new gists are created by the authenticated user. [See the documentation](https://docs.github.com/en/rest/gists/gists?apiVersion=20.2.61-28#list-gists-for-the-authenticated-user)",
  version: "0.2.11",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    async getItems() {
      return this.github.getGists();
    },
    getItemMetadata(item) {
      return {
        summary: `New gist: ${item.id}`,
        ts: Date.parse(item.created_at),
      };
    },
  },
};
