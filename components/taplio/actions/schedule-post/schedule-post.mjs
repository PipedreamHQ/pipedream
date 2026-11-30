import { ConfigurationError } from "@pipedream/platform";
import taplio from "../../taplio.app.mjs";

export default {
  key: "taplio-schedule-post",
  name: "Schedule Post",
  description: "Schedules a Taplio post draft. Taplio publishes it on LinkedIn at the chosen time. Requires the Starter plan or above. [See the documentation](https://api.taplio.com/#tag/Posts/paths/~1v1~1posts~1drafts~1{id}~1schedule/post)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    taplio,
    draftId: {
      propDefinition: [
        taplio,
        "draftId",
      ],
    },
    scheduledFor: {
      type: "string",
      label: "Publish At",
      description: "When Taplio should publish the post, as an ISO 8601 date and time, such as `2026-12-01T08:00:00Z`. Must be in the future.",
    },
  },
  async run({ $ }) {
    const date = new Date(this.scheduledFor);
    if (Number.isNaN(date.getTime())) {
      throw new ConfigurationError("`Publish At` must be an ISO 8601 date and time, such as `2026-12-01T08:00:00Z`.");
    }
    const { data } = await this.taplio.schedulePost({
      $,
      draftId: this.draftId,
      data: {
        scheduled_for: date.toISOString(),
      },
    });
    $.export("$summary", `Successfully scheduled post ${this.draftId} for ${date.toISOString()}`);
    return data;
  },
};
