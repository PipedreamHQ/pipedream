import zohoMail from "../../zoho_mail.app.mjs";

export default {
  key: "zoho_mail-search-emails",
  name: "Search Emails",
  description: "Search emails in a Zoho Mail account. [See the documentation](https://www.zoho.com/mail/help/api/get-search-emails.html)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    zohoMail,
    account: {
      propDefinition: [
        zohoMail,
        "account",
      ],
    },
    searchKey: {
      type: "string",
      label: "Search Key",
      description: "The search criteria, in the format `parameter:value`. Combine criteria with `::` for AND or `::or:` for OR. Example: `subject:invoice::from:billing@example.com`. Supported parameters include `entire`, `content`, `sender`, `to`, `cc`, `subject`, `fileName`, `fileContent`, `has`, `in`, `label`, `fromDate`, `toDate` and more. [See the documentation](https://www.zoho.com/mail/help/api/get-search-emails.html) for the full syntax.",
    },
    receivedTime: {
      type: "string",
      label: "Received Time",
      description: "Only return emails received before this time, as a Unix timestamp in milliseconds",
      optional: true,
    },
    start: {
      type: "integer",
      label: "Start",
      description: "The index (starting from 1) of the first email to return. Used for pagination. Defaults to `1`.",
      min: 1,
      optional: true,
    },
    max: {
      propDefinition: [
        zohoMail,
        "max",
      ],
    },
    includeTo: {
      type: "boolean",
      label: "Include To",
      description: "Whether to include the recipient (To) details in the response",
      optional: true,
    },
  },
  async run({ $ }) {
    const emails = (await this.zohoMail.searchEmails({
      $,
      accountId: this.account,
      params: {
        searchKey: this.searchKey,
        receivedTime: this.receivedTime,
        start: this.start,
        limit: this.max,
        includeto: this.includeTo,
      },
    })) ?? [];
    $.export("$summary", `Successfully retrieved ${emails.length} email${emails.length === 1
      ? ""
      : "s"}`);
    return emails;
  },
};
