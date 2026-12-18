import zumpo from "../../zumpo.app.mjs";
import {
  ACCOUNT_SORT_OPTIONS,
  ACCOUNT_STATUS_OPTIONS,
} from "../../common/constants.mjs";

export default {
  key: "zumpo-list-accounts",
  name: "List Accounts",
  description:
    "List connected social and messaging accounts in Zumpo, optionally filtered by profile, platform, or status. [See the documentation](https://docs.zumpo.io/accounts)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    zumpo,
    profileId: {
      propDefinition: [
        zumpo,
        "profileId",
      ],
      optional: true,
    },
    platform: {
      propDefinition: [
        zumpo,
        "platforms",
      ],
      label: "Platform Filter",
      description: "Filter accounts to one or more connected platforms.",
      optional: true,
    },
    status: {
      type: "string[]",
      label: "Status Filter",
      description: "Filter accounts by connection status.",
      options: ACCOUNT_STATUS_OPTIONS,
      optional: true,
    },
    sort: {
      type: "string",
      label: "Sort Order",
      description: "Sort accounts by ascending ('id') or descending ('-id') ID.",
      options: ACCOUNT_SORT_OPTIONS,
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of accounts to return (1-100).",
      min: 1,
      max: 100,
      default: 25,
      optional: true,
    },
    cursor: {
      type: "string",
      label: "Cursor",
      description: "Opaque pagination cursor returned by a previous List Accounts call.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.zumpo.listAccounts({
      $,
      profileId: this.profileId,
      platform: this.platform,
      status: this.status,
      sort: this.sort,
      limit: this.limit,
      cursor: this.cursor,
    });

    const accounts = response?.data ?? response?.accounts ?? [];
    const suffix = accounts.length === 1
      ? ""
      : "s";
    $.export(
      "$summary",
      `Successfully retrieved ${accounts.length} connected account${suffix}`,
    );

    return response;
  },
};
