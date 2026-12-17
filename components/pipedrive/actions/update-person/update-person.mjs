import { ConfigurationError } from "@pipedream/platform";
import { parseObject } from "../../common/utils.mjs";
import pipedriveApp from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-update-person",
  name: "Update Person",
  description: "Changes fields of an existing person (contact) in Pipedrive: name, owner, organization, emails, phones or visibility. Use it to correct or complete a contact; get the person ID with **Search Persons** or **List Persons**, the owner with **List User ID Options**, and the organization with **List Organizations**. To create a contact use **Add Person** instead; to change only labels use **Add Labels** or **Remove Labels**. Only the fields you pass are changed, but `emails` and `phones` replace the whole list, so include the existing entries you want to keep (see **Get Person Details**). Returns the updated person under `data`. Example: personId=`1042`, organizationId=`77`, emails=`[{\"value\":\"jane@acme.com\",\"primary\":true,\"label\":\"work\"}]` → person 1042 now in organization 77 with that email. [See the documentation](https://developers.pipedrive.com/docs/api/v2/Persons#updatePerson)",
  version: "0.0.18",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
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
      description: "The ID of the person to update. Use **Search Persons** or **List Persons** to get it, e.g. `1042`.",
      optional: false,
    },
    name: {
      type: "string",
      label: "Name",
      description: "The new full name of the person, e.g. `Jane Doe`.",
      optional: true,
    },
    ownerId: {
      label: "Owner ID",
      description: "The ID of the user to make the owner of this person. Use **List User ID Options** to get it, e.g. `12345678`. When omitted, the owner is not changed.",
      propDefinition: [
        pipedriveApp,
        "userId",
      ],
    },
    organizationId: {
      propDefinition: [
        pipedriveApp,
        "organizationId",
      ],
      description: "The ID of the organization to link this person to. Use **List Organizations** to get it, e.g. `77`.",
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
      description: "Visibility of the person. If omitted, visibility will be set to the default visibility setting of this item type for the authorized user.",
    },
  },
  async run({ $ }) {
    try {
      const resp =
        await this.pipedriveApp.updatePerson({
          personId: this.personId,
          name: this.name,
          owner_id: this.ownerId,
          org_id: this.organizationId,
          emails: parseObject(this.emails),
          phones: parseObject(this.phones),
          visible_to: this.visibleTo,
        });

      $.export("$summary", `Successfully updated person with ID: ${this.personId}`);

      return resp;

    } catch ({ error }) {
      throw new ConfigurationError(error);
    }
  },
};
