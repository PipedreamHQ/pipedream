import zohoMail from "../../zoho_mail.app.mjs";

export default {
  key: "zoho_mail-list-emails",
  name: "List Emails",
  description: "List emails in a folder of a Zoho Mail account. [See the documentation](https://www.zoho.com/mail/help/api/get-emails-list.html)",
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
    folderId: {
      propDefinition: [
        zohoMail,
        "folderId",
        (c) => ({
          accountId: c.account,
        }),
      ],
      description: "The folder to list emails from, e.g. `9000000000001`. Use the `folderId` field returned by **List Folders** for the selected account. If not specified, emails from all folders are listed, except sent and archived emails.",
      optional: true,
    },
    status: {
      type: "string",
      label: "Status",
      description: "Filter emails by their read status, e.g. `unread` to return only unread emails. Defaults to `all`.",
      options: [
        "read",
        "unread",
        "all",
      ],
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
    sortOrder: {
      type: "string",
      label: "Sort Order",
      description: "Sort emails by date in ascending (`true`) or descending (`false`) order, e.g. `false` to return the newest emails first. Defaults to descending.",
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
      propDefinition: [
        zohoMail,
        "includeTo",
      ],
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
