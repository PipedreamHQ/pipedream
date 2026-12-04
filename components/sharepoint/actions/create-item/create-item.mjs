// # Scopes (INTC-482). Strip the leading "// " to parse this block as YAML.
// # App-level data and `options` (dropdown scopes) are in
// # components/sharepoint/scopes.yaml.
// scopes:
//   calls:
//     - call: POST /sites/{siteId}/lists/{listId}/items
//       requires: [[Sites.ReadWrite.All]]
//   requires: [[Sites.ReadWrite.All]]
//   confidence: verified

import sharepoint from "../../sharepoint.app.mjs";

export default {
  key: "sharepoint-create-item",
  name: "Create Item",
  description: "Create a new item in a SharePoint list. Provide the column names and values for the new item as a `fields` object. [See the documentation](https://learn.microsoft.com/en-us/graph/api/listitem-create?view=graph-rest-1.0&tabs=http)",
  version: "1.0.0",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    sharepoint,
    siteId: {
      propDefinition: [
        sharepoint,
        "siteIdInput",
      ],
    },
    listId: {
      propDefinition: [
        sharepoint,
        "listIdInput",
      ],
    },
    fields: {
      propDefinition: [
        sharepoint,
        "listItemFields",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.sharepoint.createItem({
      siteId: this.siteId,
      listId: this.listId,
      data: {
        fields: this.fields,
      },
    });

    if (response?.id) {
      $.export("$summary", `Successfully created item with ID ${response.id}.`);
    }

    return response;
  },
};
