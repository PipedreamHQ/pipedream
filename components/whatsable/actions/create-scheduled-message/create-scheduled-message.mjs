import { ConfigurationError } from "@pipedream/platform";
import whatsable from "../../whatsable.app.mjs";

export default {
  key: "whatsable-create-scheduled-message",
  name: "Create Scheduled Text Message",
  description: "Schedules a WhatsApp text message to be sent at a future time. Returns the scheduled message, including its `id` (use it with **Cancel Scheduled Message**). [See the documentation](https://docs.whatsable.app/api-reference/v1/scheduled-messages/schedule-message)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    whatsable,
    to: {
      propDefinition: [
        whatsable,
        "to",
      ],
    },
    from: {
      propDefinition: [
        whatsable,
        "from",
      ],
    },
    text: {
      propDefinition: [
        whatsable,
        "text",
      ],
    },
    sendAt: {
      type: "string",
      label: "Send At",
      description: "A future RFC 3339 date-time that includes its time zone offset, e.g. `2026-12-01T09:00:00+06:00` or `2026-12-01T03:00:00Z`.",
    },
    previewUrl: {
      propDefinition: [
        whatsable,
        "previewUrl",
      ],
    },
  },
  async run({ $ }) {
    if (!/(Z|[+-]\d{2}:\d{2})$/i.test(this.sendAt) || Number.isNaN(Date.parse(this.sendAt))) {
      throw new ConfigurationError("**Send At** must be an RFC 3339 date-time with a time zone offset, e.g. `2026-12-01T09:00:00+06:00`.");
    }
    const response = await this.whatsable.scheduleMessage({
      $,
      data: {
        to: this.to,
        from: this.from,
        type: "text",
        text: {
          body: this.text,
          preview_url: this.previewUrl ?? false,
        },
        send_at: this.sendAt,
      },
    });
    $.export("$summary", `Scheduled message ${response.id} for ${response.send_at ?? this.sendAt}`);
    return response;
  },
};
