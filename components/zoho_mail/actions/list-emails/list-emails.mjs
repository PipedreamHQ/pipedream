import zohoMail from "../../zoho_mail.app.mjs";

export default {
  key: "zoho_mail-list-emails",
  name: "List Emails",
  description: "List emails in a folder of a Zoho Mail account. [See the documentation](https://www.zoho.com/mail/help/api/get-emails-list.html)",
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
    folderId: {
      propDefinition: [
        zohoMail,
        "folderId",
        (c) => ({
          accountId: c.account,
        }),
      ],
      description: "The folder to list emails from. If not specified, emails from all folders are listed.",
      optional: true,
    },
    status: {
      type: "string",
      label: "Status",
      description: "Filter emails by their read status. Defaults to `all`.",
      options: [
        "read",
        "unread",
        "all",
      ],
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
    sortOrder: {
      type: "string",
      label: "Sort Order",
      description: "Sort emails by date in ascending or descending order. Defaults to descending.",
      options: [
        {
          label: "Ascending",
          value: "true",
        },
        {
          label: "Descending",
          value: "false",
        },
      ],
      optional: true,
    },
    includeTo: {
      type: "boolean",
      label: "Include To",
      description: "Whether to include the recipient (To) details in the response",
      optional: true,
    },
  },
  async run({ $ }) {
    const emails = (await this.zohoMail.listEmails({
      $,
      accountId: this.account,
      params: {
        folderId: this.folderId,
        status: this.status,
        start: this.start,
        limit: this.max,
        sortorder: this.sortOrder ?? "false",
        includeto: this.includeTo,
      },
    })) ?? [];
    $.export("$summary", `Successfully retrieved ${emails.length} email${emails.length === 1
      ? ""
      : "s"}`);
    return emails;
  },
};
