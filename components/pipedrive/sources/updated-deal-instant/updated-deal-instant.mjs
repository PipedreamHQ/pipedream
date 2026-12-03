import { parseData } from "../../common/utils.mjs";
import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "pipedrive-updated-deal-instant",
  name: "Deal Updated (Instant)",
  description: "Emit new event instantly when an existing deal is changed in Pipedrive, such as a stage move, status change to won or lost, or a field edit, through a webhook registered when the trigger is deployed. To react only to new deals use **New Deal (Instant)** instead. Each event is the Pipedrive webhook v2 payload: `meta` (with `action`, `entity` and `timestamp`), `data` (the deal after the change) and `previous` (the changed fields' values before the change); custom field values are added under `custom_fields` with their field names. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Webhooks#addWebhook)",
  version: "0.1.15",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getExtraData() {
      return {
        event_action: "change",
        event_object: "deal",
      };
    },
    getSummary(body) {
      return `Deal successfully updated: ${body.data.id}`;
    },
    async parseData(body) {
      return await parseData({
        fn: this.pipedrive.getDealCustomFields,
        body,
      });
    },
  },
  sampleEmit,
};
