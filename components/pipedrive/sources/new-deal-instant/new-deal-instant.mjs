import common from "../common/base.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  ...common,
  key: "pipedrive-new-deal-instant",
  name: "New Deal (Instant)",
  description: "Emit new event instantly when a deal is created in Pipedrive, through a webhook registered when the trigger is deployed. Use it to react to new deals, for example to notify a team or create a follow-up task. To react to changes on existing deals use **Deal Updated (Instant)** instead. Each event is the Pipedrive webhook v2 payload: `meta` (with `action`, `entity` and `timestamp`), `data` (the new deal, including `id`, `title`, `value`, `stage_id` and `owner_id`) and `previous` (`null` for a new deal). [See the documentation](https://developers.pipedrive.com/docs/api/v1/Webhooks#addWebhook)",
  version: "0.0.19",
  type: "source",
  dedupe: "unique",
  methods: {
    ...common.methods,
    getExtraData() {
      return {
        event_action: "create",
        event_object: "deal",
      };
    },
    getSummary(body) {
      return `New Deal successfully created: ${body.data.id}`;
    },
  },
  sampleEmit,
};
