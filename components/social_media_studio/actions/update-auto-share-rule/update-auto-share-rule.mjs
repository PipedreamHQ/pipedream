import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-update-auto-share-rule",
  name: "Update Auto-Share Rule",
  description: "Changes an Auto-share rule. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    ruleId: {
      type: "string",
      label: "Rule ID",
      description: "Auto-share rule id.",
    },
    name: {
      type: "string",
      label: "Name",
      description: "Rule name.",
      optional: true,
    },
    targetAccountIds: {
      propDefinition: [
        socialMediaStudio,
        "accountIds",
      ],
      description: "Social account ids (from \"List Connected Accounts\") the posts go to. At most 10. Separate several values with commas.",
      optional: true,
    },
    captionTemplate: {
      type: "string",
      label: "Caption Template",
      description: "Post text template. Tokens: {title}, {link}, {excerpt}. Default \"{title} {link}\". Sources with no public link (ClickUp, Pipedrive, Notion pages that are not public) post no link.",
      optional: true,
    },
    includeFeaturedImage: {
      type: "boolean",
      label: "Include Featured Image",
      description: "Attach the item's featured image.",
      optional: true,
    },
    publishMode: {
      type: "string",
      label: "Publish Mode",
      description: "auto: items are published on their own. draft: items become drafts.",
      options: [
        {
          label: "Auto",
          value: "auto",
        },
        {
          label: "Draft",
          value: "draft",
        },
      ],
      optional: true,
    },
    contentTypes: {
      type: "string[]",
      label: "Content Types",
      description: "WordPress only: \"posts\", \"pages\" or both (default [\"posts\"]). Every other source uses \"items\", which is set for you. Separate several values with commas. Values: posts, pages, items.",
      optional: true,
    },
    sourceFilters: {
      type: "object",
      label: "Source Filters",
      description: "Source filters, keyed by the source platform; the values come from \"Find Auto-Share Source Options\". wordpress: {excludedCategoryIds, excludedTagIds}; webflow: {collectionIds} (none = all); notion: {databaseIds, checkboxProperty} (required: a page is shared when that box is ticked); clickup: {listIds (≤20), status} (required: a task is shared when it reaches that status); shopify: {trigger: \"products\" | \"order_milestones\"}. On update the object replaces the stored one; null clears it. Enter JSON.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.socialMediaStudio.callTool({
      $,
      tool: "update_auto_share_rule",
      args: {
        ruleId: this.ruleId,
        name: this.name,
        targetAccountIds: this.targetAccountIds,
        captionTemplate: this.captionTemplate,
        includeFeaturedImage: this.includeFeaturedImage,
        publishMode: this.publishMode,
        contentTypes: this.contentTypes,
        sourceFilters: this.sourceFilters,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Update Auto-Share Rule\"", response));
    return response;
  },
};
