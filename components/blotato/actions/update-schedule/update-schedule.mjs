import { ConfigurationError } from "@pipedream/platform";
import blotato from "../../blotato.app.mjs";

export default {
  key: "blotato-update-schedule",
  name: "Update Schedule",
  description: "Change the time, text or media of a scheduled post before it publishes."
    + " Fields left empty keep their current value."
    + " Use **List Schedules** to find the schedule ID."
    + " To cancel a post, use **Delete Schedule**."
    + " [See the documentation](https://help.blotato.com/rest-api-reference/schedules#update-scheduled-post)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    blotato,
    scheduleId: {
      propDefinition: [
        blotato,
        "scheduleId",
      ],
    },
    scheduledTime: {
      propDefinition: [
        blotato,
        "scheduledTime",
      ],
      description: "The new publish time as an ISO 8601 timestamp in the future, e.g. `2027-04-05T10:00:00Z`. Leave empty to keep the current time.",
    },
    text: {
      propDefinition: [
        blotato,
        "text",
      ],
      description: "The new text, e.g. `Our spring sale starts today`. Replaces the current text. Leave empty to keep it.",
      optional: true,
    },
    mediaUrls: {
      propDefinition: [
        blotato,
        "mediaUrls",
      ],
      description: "The new media URLs, e.g. `[\"https://database.blotato.io/image.jpg\"]`. Replaces all current media. Use **Upload Media** to get a URL. Leave empty to keep the current media.",
      optional: true,
    },
  },
  async run({ $ }) {
    const {
      scheduleId, scheduledTime, text, mediaUrls,
    } = this;
    const hasNewContent = !!text || !!mediaUrls?.length;

    if (!scheduledTime && !hasNewContent) {
      throw new ConfigurationError("Enter at least one of Scheduled Time, Text or Media URLs.");
    }

    const patch = {};
    if (scheduledTime) {
      patch.scheduledTime = scheduledTime;
    }
    if (hasNewContent) {
      // Blotato replaces the whole draft, so send the current one with the new fields
      const { schedule: { draft } } = await this.blotato.getSchedule({
        $,
        scheduleId,
      });
      patch.draft = {
        ...draft,
        content: {
          ...draft.content,
          ...(text && {
            text,
          }),
          ...(mediaUrls?.length && {
            mediaUrls,
          }),
        },
      };
    }

    await this.blotato.updateSchedule({
      $,
      scheduleId,
      data: {
        patch,
      },
    });

    $.export("$summary", `Updated scheduled post ${scheduleId}`);

    return {
      scheduleId,
      ...patch,
    };
  },
};
