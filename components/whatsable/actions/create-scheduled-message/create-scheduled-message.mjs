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
  methods: {
    _isRfc3339(value) {
      const match = /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d):([0-5]\d)(\.\d+)?(Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/i.exec(value ?? "");
      if (!match) return false;
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      const date = new Date(Date.UTC(year, month - 1, day));
      return date.getUTCFullYear() === year
        && date.getUTCMonth() === month - 1
        && date.getUTCDate() === day;
    },
  },
  async run({ $ }) {
    if (!this._isRfc3339(this.sendAt)) {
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
