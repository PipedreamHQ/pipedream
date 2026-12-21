import blotato from "../../blotato.app.mjs";
import {
  PLATFORMS, SUBACCOUNT_PLATFORMS,
} from "../../common/constants.mjs";

export default {
  key: "blotato-list-accounts",
  name: "List Accounts",
  description: "List the social accounts connected to Blotato, with their IDs, platforms and names."
    + " Accounts on Facebook, LinkedIn, YouTube, Slack, Discord and Google Business Profile also include a `subaccounts` array with their pages, playlists, channels or locations."
    + " Use the account `id` as the Account ID in **Create Post**, and a Facebook or LinkedIn subaccount `id` as the page ID."
    + " [See the documentation](https://help.blotato.com/rest-api-reference/accounts#list-connected-accounts)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    blotato,
    platform: {
      type: "string",
      label: "Platform",
      description: "Only return accounts on this platform, e.g. `facebook`. Leave empty to return all accounts.",
      options: PLATFORMS,
      optional: true,
    },
  },
  async run({ $ }) {
    const { items } = await this.blotato.listAccounts({
      $,
      params: {
        platform: this.platform,
      },
    });

    const accounts = await Promise.all(items.map(async (account) => {
      if (!SUBACCOUNT_PLATFORMS.includes(account.platform)) {
        return account;
      }
      const { items: subaccounts } = await this.blotato.listSubaccounts({
        $,
        accountId: account.id,
      });
      return {
        ...account,
        subaccounts,
      };
    }));

    $.export("$summary", `Found ${accounts.length} connected account${accounts.length === 1
      ? ""
      : "s"}`);

    return accounts;
  },
};
