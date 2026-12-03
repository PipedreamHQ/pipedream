import zohoMail from "../../zoho_mail.app.mjs";

export default {
  key: "zoho_mail-search-emails",
  name: "Search Emails",
  description: "Search emails in a Zoho Mail account. [See the documentation](https://www.zoho.com/mail/help/api/get-search-emails.html)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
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
      description: "The search criteria, in the format `parameter:value`. Combine criteria with `::` for AND or `::or:` for OR. Example: `subject:invoice::sender:billing@example.com`. Supported parameters include `entire`, `content`, `sender`, `to`, `cc`, `subject`, `fileName`, `fileContent`, `has`, `in`, `label`, `fromDate`, `toDate` and more. [See the documentation](https://www.zoho.com/mail/help/api/get-search-emails.html) for the full syntax.",
    },
    receivedTime: {
      type: "string",
      label: "Received Time",
      description: "Only return emails received before this time, as a Unix timestamp in milliseconds, e.g. `1609459200000`. If omitted, Zoho excludes emails received in approximately the last two minutes.",
      optional: true,
    },
    start: {
      propDefinition: [
        zohoMail,
        "start",
      ],
    },
    max: {
      propDefinition: [
        zohoMail,
        "max",
      ],
    },
    includeTo: {
      propDefinition: [
        zohoMail,
        "includeTo",
      ],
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
