import zerobounce from "../../zerobounce.app.mjs";
import { ConfigurationError } from "@pipedream/platform";

const MAX_EMAILS = 200;

export default {
  key: "zerobounce-validate-emails-batch",
  name: "Validate Emails in Batch",
  description: `Validates up to ${MAX_EMAILS} email addresses in one request; it can take up to 70 seconds. For larger lists, use ZeroBounce's bulk file validation. Unknown results do not use a credit. [See the documentation](https://www.zerobounce.net/docs/email-validation-api-quickstart/v2-batch-validate-emails)`,
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    zerobounce,
    emails: {
      type: "string[]",
      label: "Emails",
      description: `The email addresses to validate (up to ${MAX_EMAILS})`,
    },
    timeout: {
      type: "integer",
      label: "Timeout",
      description: "Seconds to wait for the batch, from 10 to 120",
      min: 10,
      max: 120,
      optional: true,
    },
    activityData: {
      propDefinition: [
        zerobounce,
        "activityData",
      ],
    },
    verifyPlus: {
      propDefinition: [
        zerobounce,
        "verifyPlus",
      ],
    },
  },
  methods: {
    parseEmails(emails) {
      const list = typeof emails === "string"
        ? JSON.parse(emails)
        : emails;
      return [].concat(list).map((email) => String(email).trim())
        .filter(Boolean);
    },
  },
  async run({ $ }) {
    const emails = this.parseEmails(this.emails);
    if (!emails.length || emails.length > MAX_EMAILS) {
      throw new ConfigurationError(`Provide between 1 and ${MAX_EMAILS} email addresses`);
    }
    const response = await this.zerobounce.validateEmailsBatch({
      $,
      data: {
        email_batch: emails.map((email) => ({
          email_address: email,
        })),
        // ZeroBounce documents the batch timeout as a string, e.g. "30".
        timeout: this.timeout === undefined
          ? undefined
          : String(this.timeout),
        activity_data: this.activityData,
        verify_plus: this.verifyPlus,
      },
    });
    const accountError = response.errors?.find((error) => error.email_address === "all");
    if (accountError) {
      throw new Error(`ZeroBounce: ${accountError.error}`);
    }
    $.export("$summary", `Validated ${response.email_batch?.length ?? 0} of ${emails.length} email addresses`);
    return response;
  },
};
