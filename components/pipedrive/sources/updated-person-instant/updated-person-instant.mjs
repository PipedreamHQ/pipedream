import { formatCustomFieldDataFromSource } from "../../common/utils.mjs";
import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "pipedrive-updated-person-instant",
  name: "Person Updated (Instant)",
  description: "Emit new event instantly when an existing person (contact) is changed in Pipedrive, such as a new email, phone, owner or organization, through a webhook registered when the trigger is deployed. To react only to new persons use **New Person (Instant)** instead. Each event is the Pipedrive webhook v2 payload: `meta` (with `action`, `entity` and `timestamp`), `data` (the person after the change) and `previous` (the changed fields' values before the change); custom field values are added under `custom_fields` with their field names. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Webhooks#addWebhook)",
  version: "0.1.15",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getExtraData() {
      return {
        event_action: "change",
        event_object: "person",
      };
    },
    getSummary(body) {
      return `Person successfully updated: ${body.data.id}`;
    },
    async parseData(body) {
      return await formatCustomFieldDataFromSource({
        body,
        customFieldFn: this.pipedrive.getPersonCustomFields,
        resourceFn: this.pipedrive.getPerson,
      });
    },
  },
  sampleEmit,
};
