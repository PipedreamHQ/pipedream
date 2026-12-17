import { ConfigurationError } from "@pipedream/platform";
import bulko from "../../bulko.app.mjs";
import utils from "../../common/utils.mjs";

export default {
  key: "bulko-launch-campaign",
  name: "Launch Campaign",
  description: "Create an email campaign and queue it for sending to a list of addresses or a subscriber list. This sends real email and uses email credits. [See the documentation](https://bulko.io/api/v1/openapi.yaml)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    bulko,
    confirmPermission: {
      type: "boolean",
      label: "Confirm Permission to Email",
      description: "Turn on to confirm that these recipients can lawfully receive this email and that the campaign follows the [Bulko Acceptable Use Policy](https://bulko.io/en/acceptable-use/). The campaign is not sent unless this is on.",
      default: false,
    },
    name: {
      type: "string",
      label: "Campaign Name",
      description: "An internal name for the campaign (up to 100 characters).",
    },
    subject: {
      type: "string",
      label: "Subject",
      description: "The email subject line (up to 255 characters).",
    },
    body: {
      type: "string",
      label: "Email Body (HTML)",
      description: "The email content as HTML, for example `<p>Hello, here is the update you requested.</p>`.",
    },
    recipients: {
      propDefinition: [
        bulko,
        "emails",
      ],
      label: "Recipients",
      description: "Email addresses to send to. Provide this **or** Subscriber List ID.",
      optional: true,
    },
    subscriberListId: {
      propDefinition: [
        bulko,
        "subscriberListId",
      ],
      optional: true,
    },
    senderName: {
      type: "string",
      label: "Sender Name",
      description: "Display name in the From header, for example `Alex from Acme`.",
      optional: true,
    },
    replyTo: {
      type: "string",
      label: "Reply-To",
      description: "Address that receives replies, for example `replies@example.com`.",
      optional: true,
    },
    scheduledAt: {
      type: "string",
      label: "Schedule For",
      description: "ISO 8601 date and time with timezone, for example `2026-12-31T07:00:00Z`. Leave empty to send immediately.",
      optional: true,
    },
    language: {
      propDefinition: [
        bulko,
        "language",
      ],
    },
    enableTracking: {
      type: "boolean",
      label: "Track Opens and Clicks",
      description: "Whether to track opens and clicks.",
      default: true,
      optional: true,
    },
  },
  async run({ $ }) {
    if (!this.confirmPermission) {
      throw new ConfigurationError("Confirm that the recipients may lawfully receive this campaign before launching it.");
    }
    const recipients = utils.parseEmails(this.recipients);
    if (!recipients.length && !this.subscriberListId) {
      throw new ConfigurationError("Provide either **Recipients** or **Subscriber List ID**.");
    }
    if (recipients.length && this.subscriberListId) {
      throw new ConfigurationError("Provide either **Recipients** or **Subscriber List ID**, not both.");
    }
    const response = await this.bulko.launchCampaign({
      $,
      data: {
        name: this.name,
        subject: this.subject,
        body: this.body,
        ...(recipients.length
          ? {
            recipients,
          }
          : {
            subscriber_list_id: this.subscriberListId,
          }),
        sender_name: this.senderName,
        reply_to: this.replyTo,
        scheduled_at: this.scheduledAt,
        language: this.language ?? "en",
        enable_tracking: this.enableTracking ?? true,
      },
    });
    $.export("$summary", `Campaign ${response.id} is ${response.status} for ${response.recipients} recipients`);
    return {
      id: response.id,
      status: response.status,
      scheduled_at: response.scheduled_at,
      recipients: response.recipients,
      suppressed: response.suppressed,
      stats_url: response.stats_url,
    };
  },
};
