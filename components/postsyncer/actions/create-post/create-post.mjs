import { ConfigurationError } from "@pipedream/platform";
import postsyncer from "../../postsyncer.app.mjs";
import { SCHEDULE_TYPES } from "../../common/constants.mjs";

export default {
  key: "postsyncer-create-post",
  name: "Create Post",
  description: "Creates, schedules, queues, or immediately publishes a social media post across selected accounts. [See the documentation](https://postsyncer.com/docs/api-reference/posts/create-post).",
  version: "0.0.1",
  type: "action",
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
      description: "Whether to schedule, publish immediately, or save as a draft.",
      options: SCHEDULE_TYPES,
      default: "schedule",
    },
    text: {
      type: "string",
      label: "Post Text",
      description: "The text content of the post. Required unless media is attached.",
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
      description: "Public HTTPS image, video, or document URLs (Google Drive and Dropbox share links supported), or PostSyncer media library IDs.",
      optional: true,
    },
    scheduleDate: {
      type: "string",
      label: "Schedule Date (YYYY-MM-DD)",
      description: "Date to publish when Schedule Type is `schedule`. Leave empty to use the workspace next free queue slot.",
      optional: true,
    },
    scheduleTime: {
      type: "string",
      label: "Schedule Time (HH:MM 24h)",
      description: "24-hour time to publish when Schedule Type is `schedule`.",
      optional: true,
    },
    scheduleTimezone: {
      type: "string",
      label: "Schedule Timezone (IANA)",
      description: "Optional IANA timezone (for example `America/New_York` or `UTC`).",
      optional: true,
    },
    firstComment: {
      type: "string",
      label: "First Comment",
      description: "Optional follow-up comment posted after the post publishes.",
      optional: true,
    },
    firstCommentDelay: {
      type: "integer",
      label: "First Comment Delay (Minutes)",
      description: "Minutes to wait before posting the first comment (defaults to 1).",
      optional: true,
      default: 1,
    },
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "Optional unique key (up to 128 chars) so retries never create duplicate posts.",
      optional: true,
    },
  },
  async run({ $ }) {
    const primary = {};
    if (this.text) {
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

    const accounts = (this.accountIds || [])
      .map((id) => ({
        id: Number(id),
      }))
      .filter((a) => Number.isFinite(a.id) && a.id > 0);
    if (accounts.length > 0) {
      data.accounts = accounts;
    }

    if (data.schedule_type === "schedule" && this.scheduleDate && this.scheduleTime) {
      data.schedule_for = {
        date: this.scheduleDate.trim(),
        time: this.scheduleTime.trim(),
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
