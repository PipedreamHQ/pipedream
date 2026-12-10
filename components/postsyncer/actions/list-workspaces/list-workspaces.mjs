import postsyncer from "../../postsyncer.app.mjs";

export default {
  key: "postsyncer-list-workspaces",
  name: "List Workspaces",
  description: "Lists workspaces accessible to your PostSyncer API key (`id` values can be passed to other actions). [See the documentation](https://postsyncer.com/docs/api-reference/workspaces/list).",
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
    externalId: {
      type: "string",
      label: "External ID",
      description: "Optional external workspace ID filter (e.g. `tenant_42`).",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.postsyncer.listWorkspaces({
      $,
      params: {
        external_id: this.externalId,
      },
    });
    const list = Array.isArray(response)
      ? response
      : (response?.data || []);
    $.export("$summary", `Found ${list.length} workspace${list.length === 1
      ? ""
      : "s"}`);
    return response;
  },
};
