import zohoMail from "../../zoho_mail.app.mjs";

export default {
  key: "zoho_mail-list-folders",
  name: "List Folders",
  description: "Retrieve all folders of a Zoho Mail account. [See the documentation](https://www.zoho.com/mail/help/api/get-all-folder-details.html)",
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
  },
  async run({ $ }) {
    const folders = await this.zohoMail.listFolders({
      $,
      accountId: this.account,
    });
    $.export("$summary", `Successfully retrieved ${folders.length} folder${folders.length === 1
      ? ""
      : "s"}`);
    return folders;
  },
};
