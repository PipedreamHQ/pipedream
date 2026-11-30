import { ConfigurationError } from "@pipedream/platform";
import pipedriveApp from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-merge-persons",
  name: "Merge Persons",
  description: "Merges one person (contact) into another in Pipedrive: the person `personId` is merged into `targetPersonId`, which is kept, and for single-value fields the target's value wins. Use it to clean up duplicate contacts. Get both IDs with **Search Persons** or **List Persons**, and compare them first with **Get Person Details**, because a merge cannot be undone. To merge deals use **Merge Deals** instead. Returns the resulting person. Example: personId=`1043`, targetPersonId=`1042` → person 1043 is merged into person 1042, and person 1042 is returned. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Persons#mergePersons)",
  version: "0.0.11",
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
      description: "The ID of the duplicate person to merge into the target; this person is removed. Use **Search Persons** or **List Persons** to get it, e.g. `1043`.",
      optional: false,
    },
    targetPersonId: {
      propDefinition: [
        pipedriveApp,
        "personId",
      ],
      label: "Target Person ID",
      description: "The ID of the person to keep. For single-value fields, this person's value wins over the merged person's. Use **Search Persons** or **List Persons** to get it, e.g. `1042`. Must be different from `personId`.",
      optional: false,
    },
  },
  methods: {
    mergePersons({
      id, ...opts
    }) {
      const personsApi = this.pipedriveApp.api("PersonsApi");
      return personsApi.mergePersons({
        id,
        MergePersonsRequest: opts,
      });
    },
  },
  async run({ $ }) {
    if (String(this.personId) === String(this.targetPersonId)) {
      throw new ConfigurationError("`personId` and `targetPersonId` must be different persons.");
    }
    const { data } = await this.mergePersons({
      id: this.personId,
      merge_with_id: this.targetPersonId,
    });

    $.export("$summary", `Successfully merged persons with IDs ${this.personId} and ${this.targetPersonId}`);

    return data;
  },
};
