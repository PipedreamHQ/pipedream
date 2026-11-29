import zerobounce from "../../zerobounce.app.mjs";

export default {
  key: "zerobounce-validate-email",
  name: "Validate Email",
  description: "Validates a single email address and returns its status (`valid`, `invalid`, `catch-all`, `unknown`, `spamtrap`, `abuse` or `do_not_mail`), sub-status and details. Unknown results do not use a credit. [See the documentation](https://www.zerobounce.net/docs/email-validation-api-quickstart/v2-validate-emails)",
  version: "0.0.3",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    zerobounce,
    email: {
      propDefinition: [
        zerobounce,
        "email",
      ],
      description: "The email address to validate, e.g. `valid@example.com`. ZeroBounce's sandbox addresses (such as `valid@example.com` or `invalid@example.com`) return fixed results without using credits.",
    },
    ipAddress: {
      type: "string",
      label: "IP Address",
      description: "The IP address the email signed up from, used to add location fields",
      optional: true,
    },
    timeout: {
      type: "integer",
      label: "Timeout",
      description: "Seconds to wait for the result, from 3 to 60 (default 30). When it runs out, the status is `unknown`.",
      min: 3,
      max: 60,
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
    domainInfo: {
      type: "boolean",
      label: "Domain Info",
      description: "If `true`, adds whether the domain has a website and who registered it",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.zerobounce.validateEmail({
      $,
      params: {
        email: this.email,
        ip_address: this.ipAddress,
        timeout: this.timeout,
        activity_data: this.activityData,
        verify_plus: this.verifyPlus,
        domain_info: this.domainInfo,
      },
    });
    const subStatus = response.sub_status
      ? ` (${response.sub_status})`
      : "";
    $.export("$summary", `Validated ${this.email}: ${response.status}${subStatus}`);
    return response;
  },
};
