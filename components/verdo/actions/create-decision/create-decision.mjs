import { ConfigurationError } from "@pipedream/platform";
import verdo from "../../verdo.app.mjs";

export default {
  key: "verdo-create-decision",
  name: "Create Decision",
  description: "Opens a team decision with a question and 2 to 10 options. People vote or decide in Verdo; this step never decides. [See the documentation](https://verdo.ink/docs/api)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    verdo,
    title: {
      type: "string",
      label: "Question",
      description: "The question to decide, at most 140 characters, e.g. `Approve the Q1 vendor contract?`.",
    },
    options: {
      type: "string[]",
      label: "Options",
      description: "Two to ten answers to choose between, e.g. `Approve`, `Reject`, `Defer`.",
    },
    authorityMode: {
      propDefinition: [
        verdo,
        "authorityMode",
      ],
    },
    deadlineHours: {
      type: "integer",
      label: "Deadline (Hours)",
      description: "Hours until voting closes, from 1 to 720, e.g. `24`. Verdo's default is 48.",
      min: 1,
      max: 720,
      optional: true,
    },
    participants: {
      type: "string[]",
      label: "Participants",
      description: "Email addresses of the people to invite, e.g. `sarah@example.com`.",
      optional: true,
    },
    anonymous: {
      type: "boolean",
      label: "Anonymous",
      description: "Set to `true` to hide who voted for what. Totals are still shown.",
      optional: true,
    },
    channelId: {
      type: "string",
      label: "Slack Channel ID",
      description: "Post the vote card in this Slack channel, e.g. `C0123456789`. In Slack, open the channel, click its name, and copy the Channel ID at the bottom of the About tab. Verdo's Slack app must be in the channel.",
      optional: true,
    },
    tags: {
      propDefinition: [
        verdo,
        "tags",
      ],
    },
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "Retry safety key, e.g. `pr-review-123`. While the decision this key created is open, the same key returns it instead of creating another. At most 128 characters.",
      optional: true,
    },
  },
  async run({ $ }) {
    const options = (this.options ?? []).map((o) => String(o).trim()).filter(Boolean);
    if (options.length < 2 || options.length > 10) {
      throw new ConfigurationError("Options must list 2 to 10 answers.");
    }
    if (this.title.length > 140) {
      throw new ConfigurationError("Question must be at most 140 characters.");
    }
    const response = await this.verdo.createDecision({
      $,
      data: {
        title: this.title,
        options,
        authority_mode: this.authorityMode,
        deadline_hours: this.deadlineHours,
        participants: this.participants,
        anonymous: this.anonymous,
        channel_id: this.channelId,
        tags: this.tags,
        idempotency_key: this.idempotencyKey,
        source_agent: "pipedream",
      },
    });
    $.export("$summary", response.replayed
      ? `Returned the open decision ${response.id} for this idempotency key`
      : `Created decision ${response.id}`);
    return response;
  },
};
