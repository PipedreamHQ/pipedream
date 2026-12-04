// # Scopes (INTC-482). App-level scope data is in components/sharepoint/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: POST /sites/{siteId}/lists
//       requires: [[Sites.Manage.All]]
//   option_props: [siteId]
//   requires: [[Sites.Manage.All]]
//   confidence: verified
//   notes: The docs list Sites.Manage.All as least privileged with no higher option. Sites.ReadWrite.All is not listed. This is the only tool that needs Sites.Manage.All.
//   docs: ["https://learn.microsoft.com/en-us/graph/api/list-create"]

import sharepoint from "../../sharepoint.app.mjs";

export default {
  key: "sharepoint-create-list",
  name: "Create List",
  description: "Create a new list in Microsoft Sharepoint. [See the documentation](https://learn.microsoft.com/en-us/graph/api/list-create?view=graph-rest-1.0&tabs=http)",
  version: "0.0.18",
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
        "siteId",
      ],
    },
    name: {
      type: "string",
      label: "Name",
      description: "Name of the list",
    },
    description: {
      type: "string",
      label: "Description",
      description: "Description of the list",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.sharepoint.createList({
      siteId: this.siteId,
      data: {
        displayName: this.name,
        description: this.description,
      },
    });

    if (response?.id) {
      $.export("$summary", `Successfully created list with ID ${response.id}.`);
    }

    return response;
  },
};
