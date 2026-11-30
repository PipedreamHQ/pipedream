import { ConfigurationError } from "@pipedream/platform";
import pipedriveApp from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-get-person-details",
  name: "Get person details",
  description: "Gets one person (contact) from Pipedrive by its ID, with name, emails, phones, owner, organization, label IDs and custom field values. Use it when you already have a person ID and need the contact's details, for example before **Update Person** or **Merge Persons**. To find a person ID from a name or email use **Search Persons**, or **List Persons** to browse. Returns the person under `data`; fails when no person has that ID. Example: personId=`1042` → `{\"success\": true, \"data\": {\"id\": 1042, \"name\": \"Jane Doe\", \"emails\": [{\"value\": \"jane@acme.com\", \"primary\": true}], \"org_id\": 77}}`. [See the documentation](https://developers.pipedrive.com/docs/api/v2/Persons#getPerson)",
  version: "0.0.12",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    pipedriveApp,
    personId: {
      propDefinition: [
        pipedriveApp,
        "personId",
      ],
      optional: false,
      description: "The ID of the person to get. Use **Search Persons** or **List Persons** to get it, e.g. `1042`.",
    },
  },
  async run({ $ }) {
    try {
      const resp = await this.pipedriveApp.getPerson(this.personId);

      $.export("$summary", `Successfully retrieved details for person ID: ${this.personId}`);

      return resp;

    } catch ({ error }) {
      throw new ConfigurationError(error);
    }
  },
};
