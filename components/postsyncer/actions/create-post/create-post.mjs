import { ConfigurationError } from "@pipedream/platform";
import postsyncer from "../../postsyncer.app.mjs";
import { SCHEDULE_TYPES } from "../../common/constants.mjs";

export default {
  key: "postsyncer-create-post",
  name: "Create Post",
  description: "Creates, schedules, queues, or immediately publishes a social media post across selected accounts. [See the documentation](https://postsyncer.com/docs/api-reference/posts/create).",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    postsyncer,
    workspaceId: {
      propDefinition: [
        postsyncer,
        "workspaceId",
      ],
    },
    scheduleType: {
      type: "string",
      label: "Schedule Type",
      description: "Whether to schedule, publish immediately, or save as a draft (e.g. `schedule`, `publish_now`, or `draft`).",
      options: SCHEDULE_TYPES,
      default: "schedule",
    },
    text: {
      type: "string",
      label: "Post Text",
      description: "The text content of the post (e.g. `Spring menu drops Friday!`). Required unless media is attached.",
      optional: true,
    },
    accountIds: {
      propDefinition: [
        postsyncer,
        "accountIds",
        (c) => ({
          workspaceId: c.workspaceId,
        }),
      ],
    },
    media: {
      type: "string[]",
      label: "Media URLs or Library IDs",
      description: "Public HTTPS image/video/document URLs or PostSyncer media library IDs returned by **Import Media From URL** (`media[].id`, e.g. `[\"https://example.com/photo.jpg\", \"9051\"]`).",
      optional: true,
    },
    scheduleDate: {
      type: "string",
      label: "Schedule Date (YYYY-MM-DD)",
      description: "Date to publish when Schedule Type is `schedule` (e.g. `2030-03-15`). Must be supplied together with `scheduleTime`; leave both empty to use the workspace next free queue slot.",
      optional: true,
    },
    scheduleTime: {
      type: "string",
      label: "Schedule Time (HH:MM 24h)",
      description: "24-hour time to publish when Schedule Type is `schedule` (e.g. `09:00`). Must be supplied together with `scheduleDate`.",
      optional: true,
    },
    scheduleTimezone: {
      type: "string",
      label: "Schedule Timezone (IANA)",
      description: "Optional IANA timezone (e.g. `America/New_York` or `UTC`).",
      optional: true,
    },
    firstComment: {
      type: "string",
      label: "First Comment",
      description: "Optional follow-up comment posted after the post publishes (e.g. `Link in bio!`).",
      optional: true,
    },
    firstCommentDelay: {
      type: "integer",
      label: "First Comment Delay (Minutes)",
      description: "Minutes to wait before posting the first comment (e.g. `1`). Defaults to `1`.",
      optional: true,
      default: 1,
    },
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "Optional unique key up to 128 characters so retries never create duplicate posts (e.g. `launch-post-2030-03-15`).",
      optional: true,
    },
  },
  async run({ $ }) {
    const primary = {};
    if (this.text && this.text.trim() !== "") {
      primary.text = this.text;
    }
    const parsedMedia = (this.media || [])
      .map((item) => String(item ?? "").trim())
      .filter(Boolean)
      .map((item) => (/^\d+$/.test(item)
        ? Number(item)
        : item));
    if (parsedMedia.length > 0) {
      primary.media = parsedMedia;
    }

    if (!primary.text && !primary.media) {
      throw new ConfigurationError("Provide either Post Text or at least one Media URL/ID.");
    }

    const content = [
      primary,
    ];
    if (this.firstComment && this.firstComment.trim() !== "") {
      content.push({
        text: this.firstComment.trim(),
        is_first_comment: true,
        first_comment_delay: Number.isFinite(Number(this.firstCommentDelay))
          ? Number(this.firstCommentDelay)
          : 1,
      });
    }

    const data = {
      workspace_id: Number(this.workspaceId),
      schedule_type: this.scheduleType || "schedule",
      content,
    };

    if (Array.isArray(this.accountIds) && this.accountIds.length > 0) {
      const accounts = this.accountIds.map((raw) => {
        const id = Number(raw);
        if (!Number.isInteger(id) || id <= 0) {
          throw new ConfigurationError(`Invalid account ID "${raw}". Account IDs must be positive integers.`);
        }
        return {
          id,
        };
      });
      data.accounts = accounts;
    }

    const scheduleDate = (this.scheduleDate || "").trim();
    const scheduleTime = (this.scheduleTime || "").trim();
    if (data.schedule_type === "schedule" && (scheduleDate !== "" || scheduleTime !== "")) {
      if (scheduleDate === "" || scheduleTime === "") {
        throw new ConfigurationError("Provide both `scheduleDate` and `scheduleTime` together, or leave both empty to use the next free queue slot.");
      }
      data.schedule_for = {
        date: scheduleDate,
        time: scheduleTime,
        ...(this.scheduleTimezone && this.scheduleTimezone.trim() !== ""
          ? {
            timezone: this.scheduleTimezone.trim(),
          }
          : {}),
      };
    }

    const headers = this.idempotencyKey && this.idempotencyKey.trim() !== ""
      ? {
        "Idempotency-Key": this.idempotencyKey.trim().slice(0, 128),
      }
      : undefined;

    const response = await this.postsyncer.createPost({
      $,
      headers,
      data,
    });
    $.export("$summary", `Created post #${response.id} (${response.status})`);
    return response;
  },
};
