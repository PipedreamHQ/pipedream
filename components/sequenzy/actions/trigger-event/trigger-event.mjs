import { ConfigurationError } from "@pipedream/platform";
import sequenzy from "../../sequenzy.app.mjs";
import { parseObject } from "../../common/utils.mjs";

export default {
  key: "sequenzy-trigger-event",
  name: "Trigger Event",
  description: "Trigger a custom event for a subscriber to record activity and start event-based automations. Provide either `email` or `externalId` (or both) to identify the subscriber. [See the documentation](https://docs.sequenzy.com/api-reference/subscribers/events/trigger)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    sequenzy,
    event: {
      type: "string",
      label: "Event Name",
      description: "The name of the custom event to trigger, e.g. `purchase_completed`.",
    },
    email: {
      propDefinition: [
        sequenzy,
        "email",
      ],
      description: "The subscriber's email address, e.g. `jane@example.com`. Provide `email`, `externalId`, or both.",
      optional: true,
    },
    externalId: {
      propDefinition: [
        sequenzy,
        "externalId",
      ],
    },
    eventId: {
      type: "string",
      label: "Event ID",
      description: "A unique identifier for this event occurrence used to deduplicate retries, e.g. `evt_order_98765`.",
      optional: true,
    },
    properties: {
      type: "object",
      label: "Properties",
      description: "Key-value pairs of event metadata properties, e.g. `{\"amount\": 49.99, \"currency\": \"USD\"}`.",
      optional: true,
    },
  },
  async run({ $ }) {
    if (!this.email && !this.externalId) {
      throw new ConfigurationError("At least one of `email` or `externalId` is required.");
    }

    const properties = parseObject(this.properties, "Properties");

    const response = await this.sequenzy.triggerEvent({
      $,
      data: {
        event: this.event,
        email: this.email,
        externalId: this.externalId,
        eventId: this.eventId,
        properties,
      },
    });

    const target = this.email || this.externalId;
    $.export("$summary", `Successfully triggered event "${this.event}" for ${target}`);

    return response;
  },
};
