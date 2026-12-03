import { ConfigurationError } from "@pipedream/platform";
import pipedriveApp from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-add-organization",
  name: "Add Organization",
  description: "Creates a new organization (company) in Pipedrive. Use it when the user wants to add a company that does not exist yet; search with **List Organizations** first, because this action does not check for duplicates. To attach a person to the organization, pass the returned `id` as the organization ID of **Add Person**. Returns the created organization, including its `id`, name and owner. Example: name=\"Northwind Traders\", ownerId=12345678 → creates the organization owned by that user and returns its record. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Organizations#addOrganization)",
  version: "1.0.0",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    pipedriveApp,
    name: {
      type: "string",
      label: "Name",
      description: "Name of the organization, e.g. `Northwind Traders`.",
    },
    ownerId: {
      type: "integer",
      label: "Owner ID",
      description: "Numeric ID of the Pipedrive user who will own this organization, e.g. `12345678`. Use **List User ID Options** to get it. When omitted, the authorized user is the owner.",
      optional: true,
    },
    visibleTo: {
      propDefinition: [
        pipedriveApp,
        "visibleTo",
      ],
      description: "Visibility of the organization, e.g. `3` for the entire company or `1` for owner only. If omitted, visibility will be set to the default visibility setting of this item type for the authorized user.",
    },
  },
  async run({ $ }) {
    try {
      const resp = await this.pipedriveApp.addOrganization({
        name: this.name,
        owner_id: this.ownerId,
        visible_to: this.visibleTo,
      });

      $.export("$summary", "Successfully added organization");

      return resp;
    } catch ({ error }) {
      throw new ConfigurationError(error);
    }
  },
};
