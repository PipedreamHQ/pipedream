import common from "../common/base.mjs";

export default {
  ...common,
  key: "pipedrive-new-event-instant",
  name: "New Event (Instant)",
  description: "Emit new event instantly for any Pipedrive webhook event that matches the chosen action and object, through a webhook registered when the trigger is deployed. Use it when no specific trigger fits, for example to watch deleted deals (`eventAction`=`delete`, `eventObject`=`deal`) or every new activity (`create`, `activity`); use `*` in either prop to match all. For common cases prefer **New Deal (Instant)**, **Deal Updated (Instant)**, **New Person (Instant)**, **Person Updated (Instant)** or **Lead Updated (Instant)**. Each event is the Pipedrive webhook v2 payload: `meta` (with `action`, `entity`, `entity_id` and `timestamp`), `data` (the object after the event) and `previous` (the changed or deleted values). [See the documentation](https://developers.pipedrive.com/docs/api/v1/Webhooks#addWebhook)",
  version: "0.0.10",
  type: "source",
  dedupe: "unique",
  props: {
    ...common.props,
    eventAction: {
      type: "string",
      label: "Event Action",
      description: "The kind of change to emit events for, e.g. `delete`. Use `*` to match every action.",
      options: [
        "*",
        "create",
        "change",
        "delete",
      ],
    },
    eventObject: {
      type: "string",
      label: "Event Object",
      description: "The kind of Pipedrive object to emit events for, e.g. `deal`. Use `*` to match every object.",
      options: [
        "*",
        "activity",
        "deal",
        "lead",
        "note",
        "organization",
        "person",
        "pipeline",
        "product",
        "stage",
        "user",
      ],
    },
  },
  methods: {
    ...common.methods,
    getExtraData() {
      return {
        event_action: this.eventAction,
        event_object: this.eventObject,
      };
    },
    getSummary(body) {
      return `New ${body.meta.action}.${body.meta.entity} event`;
    },
  },
};
