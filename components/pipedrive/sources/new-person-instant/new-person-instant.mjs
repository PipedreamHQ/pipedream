import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "pipedrive-new-person-instant",
  name: "New Person (Instant)",
  description: "Emit new event instantly when a person (contact) is created in Pipedrive, through a webhook registered when the trigger is deployed. Use it to react to new contacts, for example to sync them to another tool. To react to changes on existing persons use **Person Updated (Instant)** instead. Each event is the Pipedrive webhook v2 payload: `meta` (with `action`, `entity` and `timestamp`), `data` (the new person, including `id`, `name`, `emails`, `phones` and `org_id`) and `previous` (`null` for a new person). [See the documentation](https://developers.pipedrive.com/docs/api/v1/Webhooks#addWebhook)",
  version: "0.0.19",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getExtraData() {
      return {
        event_action: "create",
        event_object: "person",
      };
    },
    getSummary(body) {
      return `New Person successfully created: ${body.data.id}`;
    },
  },
  sampleEmit,
};
