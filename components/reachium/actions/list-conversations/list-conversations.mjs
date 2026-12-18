import reachium from "../../reachium.app.mjs";
import {
  DEFAULT_MAX_RESULTS,
  LEAD_TAGS,
  MAX_CONVERSATIONS_PAGE_SIZE,
  MAX_CONVERSATION_PAGES,
  MAX_CONVERSATION_RESULTS,
} from "../../common/constants.mjs";
import { parseArray } from "../../common/utils.mjs";

export default {
  key: "reachium-list-conversations",
  name: "List Conversations",
  description: "List the most recent LinkedIn inbox conversations across the workspace's connected LinkedIn accounts."
    + " Returns `conversations`, each with `chat_id`, the contact `name`, `unread` count, `last_message_at`,"
    + " the `lead` and `campaign` it belongs to (when it came from a campaign), `status`, `tags` and `last_category`,"
    + " plus `notes` when Reachium flags something about the result."
    + " Every call reads the live LinkedIn inbox, so it is capped at 100 conversations and looks at no more than"
    + " the 100 most recent ones. Filters are applied to each page after it is fetched,"
    + " so a filtered call can return fewer matches than `maxResults`, or none, even when older matches exist."
    + " Use **List Campaigns** to find a campaign ID to filter by."
    + " [See the documentation](https://app.reachium.io/api/v1/openapi.json)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    reachium,
    campaignId: {
      propDefinition: [
        reachium,
        "campaignId",
      ],
      description: "Only return conversations that belong to this campaign (a UUID),"
        + " e.g. `3f2b8c1e-9a4d-4e7b-b1c2-5d6e7f8a9b0c`. Use **List Campaigns** to find it (the `id` field).",
      optional: true,
    },
    status: {
      type: "string[]",
      label: "Status",
      description: "Only return conversations whose `status` (the lead's state in its campaign) is one of these values,"
        + " e.g. `[\"needs_response\", \"positive_reply\"]`. Valid values are the ones returned in the `status` field.",
      optional: true,
    },
    tags: {
      type: "string[]",
      label: "Tags",
      description: "Only return conversations whose lead has at least one of these tags, e.g. `[\"positive_reply\"]`."
        + " Valid values: `positive_reply`, `not_a_fit`, `booked_in`, `no_engagement`, `off_platform_activity`,"
        + " `follow_up_later`, `do_not_contact`, `customer`.",
      options: LEAD_TAGS,
      optional: true,
    },
    maxResults: {
      propDefinition: [
        reachium,
        "maxResults",
      ],
      description: "Maximum number of conversations to return, e.g. `25`. Defaults to `50`, cannot exceed `100`.",
      max: MAX_CONVERSATION_RESULTS,
    },
  },
  async run({ $ }) {
    const max = Math.min(this.maxResults ?? DEFAULT_MAX_RESULTS, MAX_CONVERSATION_RESULTS);
    const status = parseArray(this.status);
    const tags = parseArray(this.tags);
    const hasFilter = !!(this.campaignId || status || tags);

    const conversations = [];
    const notes = [];
    let cursor;
    let pages = 0;
    do {
      const { data } = await this.reachium.listConversations({
        $,
        params: {
          campaign_id: this.campaignId,
          status: status?.join(","),
          tags: tags?.join(","),
          limit: hasFilter
            ? MAX_CONVERSATIONS_PAGE_SIZE
            : Math.min(max, MAX_CONVERSATIONS_PAGE_SIZE),
          cursor,
        },
      });
      conversations.push(...(data.items ?? []));
      if (data.note && !notes.includes(data.note)) {
        notes.push(data.note);
      }
      cursor = data.next_cursor;
      pages++;
    } while (cursor && conversations.length < max && pages < MAX_CONVERSATION_PAGES);

    const result = {
      conversations: conversations.slice(0, max),
    };
    if (notes.length) {
      result.notes = notes;
    }
    $.export("$summary", `Found ${result.conversations.length} conversation(s)`
      + (notes.length
        ? `. Note: ${notes.join(" ")}`
        : ""));
    return result;
  },
};
