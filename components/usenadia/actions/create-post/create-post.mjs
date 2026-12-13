import { ConfigurationError } from "@pipedream/platform";
import usenadia from "../../usenadia.app.mjs";
import {
  parseMedia,
  parseObject,
  parseSettings,
  toIsoDate,
  toPostHtml,
} from "../../common/utils.mjs";

export default {
  key: "usenadia-create-post",
  name: "Create Post",
  description: "Schedule a post on a channel, at a date or in the channel's next free slot, or save it as a draft. [See the documentation](https://usenadia.com/docs/public-api/posts/overview#create-a-post)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    usenadia,
    workspaceId: {
      propDefinition: [
        usenadia,
        "workspaceId",
      ],
    },
    channelId: {
      propDefinition: [
        usenadia,
        "channelId",
        (c) => ({
          workspaceId: c.workspaceId,
        }),
      ],
      description: "The channel to post on",
    },
    type: {
      type: "string",
      label: "Type",
      description: "**Schedule** publishes the post at its date. **Draft** saves it without publishing: with a date to come it is placed on the calendar, without one it waits in the drafts.",
      options: [
        {
          label: "Schedule",
          value: "schedule",
        },
        {
          label: "Draft",
          value: "draft",
        },
      ],
      default: "schedule",
    },
    content: {
      type: "string",
      label: "Content",
      description: "The text of the post. Plain text is wrapped in paragraphs (line breaks are kept); HTML is accepted and sanitized.",
    },
    useNextFreeSlot: {
      type: "boolean",
      label: "Use Next Free Slot",
      description: "Place the post in the next free slot of the channel's posting schedule instead of **Date**",
      default: false,
      optional: true,
    },
    date: {
      type: "string",
      label: "Date",
      description: "When the post goes out, ISO 8601 (for example `2027-01-15T10:00:00Z`). A date without an offset is read as UTC. Required to schedule, unless **Use Next Free Slot** is on.",
      optional: true,
    },
    mediaUrls: {
      type: "string[]",
      label: "Media URLs",
      description: "Public URLs of images or videos (ending in `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp` or `.mp4`). Each one is imported into your media library, then attached. Instagram and TikTok need at least one.",
      optional: true,
    },
    uploadedMedia: {
      type: "string[]",
      label: "Uploaded Media",
      description: "Media already in your library, as returned by **Upload File** or **Upload Media from URL**: objects (or JSON strings) with `id` and `path`, for example `{ \"id\": \"cm4med0001\", \"path\": \"https://media.usenadia.com/k3J9aQ2xZp.mp4\" }`",
      optional: true,
    },
    settings: {
      type: "object",
      label: "Channel Settings",
      description: "Settings of the channel's platform, as an object or a JSON string, for example `{ \"post_type\": \"post\" }` for Instagram. `\"true\"` and `\"false\"` are sent as booleans. TikTok requires several settings. [See the settings per platform](https://usenadia.com/docs/public-api/posts/overview#settings-per-platform)",
      optional: true,
    },
    tags: {
      type: "string[]",
      label: "Tags",
      description: "Names of tags of your organization, as the app shows them. A name that is not one of your tags is ignored.",
      optional: true,
    },
  },
  async run({ $ }) {
    let date;
    if (this.useNextFreeSlot) {
      const slot = await this.usenadia.findFreeSlot({
        $,
        channelId: this.channelId,
      });
      if (!slot?.date) {
        throw new Error("UseNadia returned no free slot for this channel");
      }
      date = toIsoDate(slot.date, "Free slot");
    } else if (this.date) {
      date = toIsoDate(this.date, "Date");
    } else if (this.type === "schedule") {
      throw new ConfigurationError("Set **Date**, or turn on **Use Next Free Slot**, to schedule a post");
    }

    const image = parseMedia(this.uploadedMedia);
    for (const url of parseObject(this.mediaUrls) || []) {
      const media = await this.usenadia.importMediaFromUrl({
        $,
        url,
      });
      if (this.usenadia.isImport(media)) {
        throw new Error(`The import of ${url} is still running: upload it first with **Upload Media from URL**, then pass it in **Uploaded Media**`);
      }
      image.push({
        id: media.id,
        path: media.path,
      });
    }

    const tags = (parseObject(this.tags) || [])
      .map((tag) => String(tag).trim())
      .filter(Boolean)
      .map((tag) => ({
        value: tag,
        label: tag,
      }));

    const response = await this.usenadia.createPost({
      $,
      data: {
        type: this.type,
        ...(date
          ? {
            date,
          }
          : {}),
        shortLink: false,
        tags,
        posts: [
          {
            integration: {
              id: this.channelId,
            },
            value: [
              {
                content: toPostHtml(this.content),
                image,
              },
            ],
            // The server sets `__type` to the channel's platform itself.
            settings: parseSettings(this.settings),
          },
        ],
      },
    });

    const postId = Array.isArray(response)
      ? response[0]?.postId
      : undefined;
    const when = date
      ? ` for ${date}`
      : "";
    $.export("$summary", this.type === "draft"
      ? `Successfully saved draft ${postId}${when}`
      : `Successfully scheduled post ${postId}${when}`);
    return response;
  },
};
