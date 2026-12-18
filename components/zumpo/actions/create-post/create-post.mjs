import { ConfigurationError } from "@pipedream/platform";
import zumpo from "../../zumpo.app.mjs";

function parsePlatformTargets(rawPlatforms) {
  if (rawPlatforms === undefined || rawPlatforms === null || rawPlatforms === "") {
    return [];
  }

  let items = rawPlatforms;
  if (typeof items === "string") {
    const trimmed = items.trim();
    if (!trimmed) {
      return [];
    }
    try {
      items = JSON.parse(trimmed);
    } catch {
      throw new ConfigurationError(
        "Target Platforms must be a valid JSON array or list of 'platform:accountId' entries.",
      );
    }
  }

  if (!Array.isArray(items)) {
    throw new ConfigurationError(
      "Target Platforms must be an array of target objects or 'platform:accountId' strings.",
    );
  }

  return items.map((entry, index) => {
    if (typeof entry === "string") {
      const trimmed = entry.trim();
      if (trimmed.startsWith("{")) {
        let parsed;
        try {
          parsed = JSON.parse(trimmed);
        } catch {
          throw new ConfigurationError(
            `Target Platforms item at index ${index} is not valid JSON.`,
          );
        }
        if (!parsed || typeof parsed !== "object" || !parsed.platform || !parsed.accountId) {
          throw new ConfigurationError(
            `Target Platforms item at index ${index} must include 'platform' and 'accountId'.`,
          );
        }
        return parsed;
      }

      const separatorIdx = trimmed.indexOf(":");
      if (separatorIdx <= 0 || separatorIdx === trimmed.length - 1) {
        throw new ConfigurationError(
          `Target Platforms item at index ${index} must be JSON or 'platform:accountId' format.`,
        );
      }
      return {
        platform: trimmed.slice(0, separatorIdx)
          .trim(),
        accountId: trimmed.slice(separatorIdx + 1)
          .trim(),
      };
    }

    if (entry && typeof entry === "object" && entry.platform && entry.accountId) {
      return entry;
    }

    throw new ConfigurationError(
      `Target Platforms item at index ${index} must include 'platform' and 'accountId'.`,
    );
  });
}

export default {
  key: "zumpo-create-post",
  name: "Create Post",
  description:
    "Publish immediately, schedule, or save a draft social post across connected platforms via Zumpo. [See the documentation](https://docs.zumpo.io/posts)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    zumpo,
    content: {
      propDefinition: [
        zumpo,
        "content",
      ],
      optional: true,
    },
    platforms: {
      type: "string[]",
      label: "Target Platforms",
      description:
        "Target platform accounts to publish to. Provide either 'platform:accountId' strings (e.g. 'instagram:a1b2c3d4e5f6a7b8c9d0e1f2') or JSON target objects containing 'platform', 'accountId', and optional 'customContent'/'options'. Required unless saving as a draft.",
      optional: true,
    },
    publishNow: {
      type: "boolean",
      label: "Publish Now",
      description:
        "Publish immediately across all targets. Mutually exclusive with Scheduled For and Save as Draft.",
      default: false,
      optional: true,
    },
    scheduledFor: {
      type: "string",
      label: "Scheduled For",
      description:
        "ISO 8601 date-time to schedule publishing (e.g. '2026-07-30T09:00:00.000Z'). Mutually exclusive with Publish Now and Save as Draft.",
      optional: true,
    },
    isDraft: {
      type: "boolean",
      label: "Save as Draft",
      description:
        "Save the post as a draft without dispatching to platforms. Mutually exclusive with Publish Now and Scheduled For.",
      default: false,
      optional: true,
    },
    timezone: {
      type: "string",
      label: "Timezone",
      description: "Optional IANA timezone for scheduled posts (e.g. 'America/New_York').",
      optional: true,
    },
    title: {
      type: "string",
      label: "Title",
      description:
        "Optional durable root title (consumed natively by YouTube unless overridden in target options).",
      optional: true,
    },
    mediaIds: {
      type: "string[]",
      label: "Media IDs",
      description: "Optional ordered list of up to 35 team-owned Zumpo media IDs to attach.",
      optional: true,
    },
    tags: {
      type: "string[]",
      label: "Tags",
      description: "Optional durable keyword tags (consumed natively by YouTube).",
      optional: true,
    },
    internalNotes: {
      type: "string",
      label: "Internal Notes",
      description:
        "Optional team-internal collaboration notes (max 2000 characters). Never sent to social platforms.",
      optional: true,
    },
    skipDuplicateCheck: {
      type: "boolean",
      label: "Skip Duplicate Check",
      description:
        "Bypass the 24-hour duplicate content guard while keeping idempotency replay active.",
      optional: true,
    },
    idempotencyKey: {
      propDefinition: [
        zumpo,
        "idempotencyKey",
      ],
    },
  },
  async run({ $ }) {
    const publishNow = Boolean(this.publishNow);
    const isDraft = Boolean(this.isDraft);
    const scheduledFor = this.scheduledFor?.trim() || "";

    const activeModes = [
      publishNow,
      isDraft,
      Boolean(scheduledFor),
    ].filter(Boolean).length;
    if (activeModes > 1) {
      throw new ConfigurationError(
        "Publish Now, Scheduled For, and Save as Draft are mutually exclusive.",
      );
    }

    const targets = parsePlatformTargets(this.platforms);
    if (!isDraft && targets.length === 0) {
      throw new ConfigurationError(
        "At least one target platform entry is required unless Save as Draft is enabled.",
      );
    }

    const hasMedia = Array.isArray(this.mediaIds) && this.mediaIds.length > 0;
    const hasContent = typeof this.content === "string" && this.content.trim().length > 0;
    if (!hasContent && !hasMedia) {
      throw new ConfigurationError(
        "Provide either Post Content or at least one Media ID.",
      );
    }

    const data = {};
    if (this.content !== undefined && this.content !== "") {
      data.content = this.content;
    }
    if (targets.length > 0) {
      data.platforms = targets;
    }
    if (publishNow) {
      data.publishNow = true;
    }
    if (scheduledFor) {
      data.scheduledFor = scheduledFor;
    }
    if (isDraft) {
      data.isDraft = true;
    }
    if (this.timezone) {
      data.timezone = this.timezone;
    }
    if (this.title) {
      data.title = this.title;
    }
    if (hasMedia) {
      data.mediaIds = this.mediaIds;
    }
    if (Array.isArray(this.tags) && this.tags.length > 0) {
      data.tags = this.tags;
    }
    if (this.internalNotes) {
      data.internalNotes = this.internalNotes;
    }
    if (this.skipDuplicateCheck !== undefined) {
      data.skipDuplicateCheck = Boolean(this.skipDuplicateCheck);
    }

    const response = await this.zumpo.createPost({
      $,
      data,
      idempotencyKey: this.idempotencyKey,
    });

    const postId = response?.post?.id || response?.post?._id || "new post";
    const modeLabel = isDraft
      ? "Saved draft post"
      : scheduledFor
        ? "Scheduled post"
        : "Created post";
    $.export("$summary", `${modeLabel} (${postId})`);

    return response;
  },
};
