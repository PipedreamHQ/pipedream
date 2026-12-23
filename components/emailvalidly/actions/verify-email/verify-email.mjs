import app from "../../emailvalidly.app.mjs";

export default {
  key: "emailvalidly-verify-email",
  name: "Verify Email Address",
  description: "Check one email address for delivery risks before a CRM import or signup. A new check uses account allowance or a credit. [See the documentation](https://www.emailvalidly.com/email-verification-api)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    app,
    email: {
      type: "string",
      label: "Email Address",
      description: "One email address you have permission to verify.",
    },
    eventId: {
      type: "string",
      label: "Verification Event ID",
      description: "Unique per check. Use 8–100 letters, digits, underscores or hyphens. Map a stable form submission ID here so retries reuse the result.",
    },
    deep: {
      type: "boolean",
      label: "Deep Check",
      description: "Request SMTP and catch-all checks if your plan supports them.",
      optional: true,
      default: false,
    },
  },
  async run({ $ }) {
    const result = await this.app.verify({
      $,
      email: this.email,
      deep: this.deep,
      eventId: this.eventId,
    });
    $.export("$summary", "Completed one email verification");
    return result;
  },
};
