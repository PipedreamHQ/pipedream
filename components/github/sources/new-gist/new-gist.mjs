// # Scopes (INTC-482). App-level scope data is in components/github/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /gists (timer)
//       requires: [[gist]]
//   requires: [[gist]]
//   confidence: verified
//   notes: Works with no scope but lists only public gists; secret gists appeared only with gist.
//   docs: ["https://docs.github.com/en/rest/gists/gists"]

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
