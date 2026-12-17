import { ConfigurationError } from "@pipedream/platform";
import sequenzy from "../../sequenzy.app.mjs";
import { parseObject } from "../../common/utils.mjs";

export default {
  key: "sequenzy-send-transactional-email",
  name: "Send Transactional Email",
  description: "Send a transactional or consented marketing email using a saved template slug or custom subject and HTML body. Provide either `slug` or both `subject` and `body`. [See the documentation](https://docs.sequenzy.com/api-reference/transactional/send)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    sequenzy,
    to: {
      type: "string[]",
      label: "To",
      description: "Recipient email addresses (up to 50), e.g. `[\"jane@example.com\"]`.",
    },
    slug: {
      type: "string",
      label: "Template Slug",
      description: "The slug of a saved transactional email template, e.g. `welcome-email`. Found in **Transactional** in the Sequenzy dashboard. Required unless both `subject` and `body` are provided.",
      optional: true,
    },
    subject: {
      type: "string",
      label: "Subject",
      description: "Email subject line for direct content sends, e.g. `Welcome to Acme!`. Required together with `body` when `slug` is not provided.",
      optional: true,
    },
    body: {
      type: "string",
      label: "HTML Body",
      description: "HTML email content for direct content sends, e.g. `<h1>Welcome!</h1><p>Thanks for signing up.</p>`. Required together with `subject` when `slug` is not provided.",
      optional: true,
    },
    variables: {
      type: "object",
      label: "Variables",
      description: "Key-value pairs for template placeholder substitution, e.g. `{\"firstName\": \"Jane\", \"resetUrl\": \"https://example.com/reset\"}`.",
      optional: true,
    },
    from: {
      type: "string",
      label: "From",
      description: "Custom sender address from a verified domain, e.g. `Acme <noreply@acme.com>`.",
      optional: true,
    },
    replyTo: {
      type: "string",
      label: "Reply-To",
      description: "Reply-To email address, e.g. `support@acme.com`.",
      optional: true,
    },
    cc: {
      type: "string[]",
      label: "CC",
      description: "Carbon copy recipient email addresses (up to 50, transactional emails only), e.g. `[\"team@example.com\"]`.",
      optional: true,
    },
    bcc: {
      type: "string[]",
      label: "BCC",
      description: "Blind carbon copy recipient email addresses (up to 50, transactional emails only), e.g. `[\"archive@example.com\"]`.",
      optional: true,
    },
    emailType: {
      type: "string",
      label: "Email Type",
      description: "Delivery policy for the email. One of `transactional` or `marketing`, e.g. `transactional`. Defaults to `transactional`.",
      options: [
        "transactional",
        "marketing",
      ],
      optional: true,
    },
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "A caller-owned key (up to 255 characters) to safely deduplicate retried sends for 14 days, e.g. `order-12345-confirmation`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const recipients = Array.isArray(this.to)
      ? this.to
        .filter((item) => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
      : (typeof this.to === "string" && this.to.trim()
        ? [
          this.to.trim(),
        ]
        : []);

    if (!recipients.length) {
      throw new ConfigurationError("At least one recipient email address is required in `to`.");
    }

    const hasSlug = Boolean(this.slug?.trim());
    const hasDirectContent = Boolean(this.subject?.trim() && this.body?.trim());
    if (!hasSlug && !hasDirectContent) {
      throw new ConfigurationError("Provide either `slug` (saved template) or both `subject` and `body` (direct HTML content).");
    }

    const to = recipients.length === 1
      ? recipients[0]
      : recipients;
    const variables = parseObject(this.variables, "Variables");
    const idempotencyKey = this.idempotencyKey?.trim();

    const response = await this.sequenzy.sendTransactionalEmail({
      $,
      headers: idempotencyKey
        ? {
          "Idempotency-Key": idempotencyKey,
        }
        : undefined,
      data: {
        to,
        slug: hasSlug
          ? this.slug.trim()
          : undefined,
        subject: this.subject,
        body: this.body,
        variables,
        from: this.from,
        replyTo: this.replyTo,
        cc: this.cc?.length
          ? this.cc
          : undefined,
        bcc: this.bcc?.length
          ? this.bcc
          : undefined,
        emailType: this.emailType,
      },
    });

    if (response?.success !== true || !response?.emailSendId) {
      throw new Error(response?.error || "Sequenzy did not return a confirmed emailSendId.");
    }

    const recipientLabel = Array.isArray(to)
      ? `${to.length} recipients`
      : to;
    $.export("$summary", `Successfully queued email ${response.emailSendId} to ${recipientLabel}`);

    return response;
  },
};
