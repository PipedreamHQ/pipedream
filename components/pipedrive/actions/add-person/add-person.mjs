import { ConfigurationError } from "@pipedream/platform";
import { parseObject } from "../../common/utils.mjs";
import pipedriveApp from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-add-person",
  name: "Add Person",
  description: "Creates a new person (contact) in Pipedrive, optionally linked to an organization. Use it when the user wants to add a contact that does not exist yet; check **List Persons** first, because this action does not check for duplicates. Use **List Organizations** to get the organization ID to link, or **Add Organization** to create it first. Returns the created person, including its `id`, name, emails and phones. Example: name=\"Maria Lopez\", organizationId=42, emails=[{\"value\":\"maria@northwind.example\",\"primary\":true,\"label\":\"work\"}] (each email is an object, not a plain string) → creates the person under organization 42 and returns the record. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Persons#addPerson)",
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
      description: "Full name of the person, e.g. `Maria Lopez`.",
    },
    ownerId: {
      type: "integer",
      label: "Owner ID",
      description: "Numeric ID of the Pipedrive user who will own this person, e.g. `12345678`. Use **List User ID Options** to get it. When omitted, the authorized user is the owner.",
      optional: true,
    },
    organizationId: {
      type: "integer",
      label: "Organization ID",
      description: "Numeric ID of the organization this person belongs to, e.g. `42`. Use **List Organizations** to get it.",
      optional: true,
    },
    emails: {
      propDefinition: [
        pipedriveApp,
        "emails",
      ],
    },
    phones: {
      propDefinition: [
        pipedriveApp,
        "phones",
      ],
    },
    visibleTo: {
      propDefinition: [
        pipedriveApp,
        "visibleTo",
      ],
      description: "Visibility of the person, e.g. `3` for the entire company or `1` for owner only. If omitted, visibility will be set to the default visibility setting of this item type for the authorized user.",
    },
  },
  async run({ $ }) {
    try {
      const resp =
        await this.pipedriveApp.addPerson({
          name: this.name,
          owner_id: this.ownerId,
          org_id: this.organizationId,
          emails: parseObject(this.emails),
          phones: parseObject(this.phones),
          visible_to: this.visibleTo,
        });

      $.export("$summary", "Successfully added person");

      return resp;

    } catch ({ error }) {
      throw new ConfigurationError(error);
    }
  },
};
