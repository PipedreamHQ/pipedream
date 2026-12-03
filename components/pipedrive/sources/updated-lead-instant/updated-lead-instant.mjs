import { formatCustomFieldDataFromSource } from "../../common/utils.mjs";
import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "pipedrive-updated-lead-instant",
  name: "Lead Updated (Instant)",
  description: "Emit new event instantly when an existing lead is changed in Pipedrive, such as a new title, owner, value or labels, through a webhook registered when the trigger is deployed. Use it to react to lead updates, for example to sync a lead's changes elsewhere. Each event is the Pipedrive webhook v2 payload: `meta` (with `action`, `entity` and `timestamp`), `data` (the lead after the change) and `previous` (the changed fields' values before the change); custom field values are added under `custom_fields` with their field names. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Webhooks#addWebhook)",
  version: "0.1.15",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getExtraData() {
      return {
        event_action: "change",
        event_object: "lead",
      };
    },
    getSummary(body) {
      return `Lead successfully updated: ${body.data.id}`;
    },
    async parseData(body) {
      return await formatCustomFieldDataFromSource({
        body,
        customFieldFn: this.pipedrive.getDealCustomFields,
        resourceFn: this.pipedrive.getLead,
      });
    },
  },
  sampleEmit,
};
