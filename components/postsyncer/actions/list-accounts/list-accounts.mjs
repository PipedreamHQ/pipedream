import postsyncer from "../../postsyncer.app.mjs";
import { SOCIAL_PROVIDERS } from "../../common/constants.mjs";

export default {
  key: "postsyncer-list-accounts",
  name: "List Accounts",
  description: "Lists connected social accounts (`id` values can be passed to **Create Post**). [See the documentation](https://postsyncer.com/docs/api-reference/accounts/list).",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    postsyncer,
    workspaceId: {
      propDefinition: [
        postsyncer,
        "workspaceId",
      ],
      optional: true,
    },
    provider: {
      type: "string",
      label: "Social Network",
      description: "Optional network filter (e.g. `instagram` or `linkedin`).",
      options: SOCIAL_PROVIDERS,
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.postsyncer.listAccounts({
      $,
      params: {
        workspace_id: this.workspaceId,
        provider: this.provider,
      },
    });
    const count = Array.isArray(response)
      ? response.length
      : 0;
    $.export("$summary", `Found ${count} social account${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
