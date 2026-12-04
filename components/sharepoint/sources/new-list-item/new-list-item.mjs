// # Scopes (INTC-482). App-level scope data is in components/sharepoint/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /sites/{siteId}/lists/{listId}/items (polled)
//       requires: [[Sites.Read.All]]
//   option_props: [siteId, listId]
//   requires: [[Sites.Read.All]]
//   confidence: verified
//   docs: ["https://learn.microsoft.com/en-us/graph/api/listitem-list"]

import common from "../common/common.mjs";

export default {
  ...common,
  key: "sharepoint-new-list-item",
  name: "New List Item",
  description: "Emit new event when a new list item is created in Microsoft Sharepoint.",
  version: "0.0.16",
  type: "source",
  dedupe: "unique",
  props: {
    ...common.props,
    siteId: {
      propDefinition: [
        common.props.sharepoint,
        "siteId",
      ],
    },
    listId: {
      propDefinition: [
        common.props.sharepoint,
        "listId",
        (c) => ({
          siteId: c.siteId,
        }),
      ],
    },
  },
  methods: {
    ...common.methods,
    getResourceFn() {
      return this.sharepoint.listItems;
    },
    getArgs() {
      return {
        siteId: this.siteId,
        listId: this.listId,
        params: {
          expand: "fields",
        },
      };
    },
    getTsField() {
      return "createdDateTime";
    },
    generateMeta(item) {
      return {
        id: item.id.slice(-64),
        summary: `New Item ${item.id}`,
        ts: Date.parse(item.createdDateTime),
      };
    },
  },
};
