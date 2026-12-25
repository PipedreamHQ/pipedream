import socialMediaStudio from "../../social_media_studio.app.mjs";

export default {
  key: "social_media_studio-create-auto-share-rule",
  name: "Create Auto-Share Rule",
  description: "Shares the new items of a source, such as blog posts, to social accounts. [See the documentation](https://docs.so-me.studio/mcp/automation-builders)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    socialMediaStudio,
    name: {
      type: "string",
      label: "Name",
      description: "Rule name.",
    },
    sourceId: {
      type: "string",
      label: "Source ID",
      description: "Source id from \"List Auto-Share Sources\".",
    },
    targetAccountIds: {
      propDefinition: [
        socialMediaStudio,
        "accountIds",
      ],
      description: "Social account ids (from \"List Connected Accounts\") the posts go to. At most 10. Separate several values with commas.",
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
      description: "Attach the item's featured image (default true)",
      optional: true,
    },
    publishMode: {
      type: "string",
      label: "Publish Mode",
      description: "auto: each item is published on its own. draft: each item becomes a draft a person reviews. Defaults to draft over MCP.",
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
      tool: "create_auto_share_rule",
      args: {
        name: this.name,
        sourceId: this.sourceId,
        targetAccountIds: this.targetAccountIds,
        captionTemplate: this.captionTemplate,
        includeFeaturedImage: this.includeFeaturedImage,
        publishMode: this.publishMode,
        contentTypes: this.contentTypes,
        sourceFilters: this.sourceFilters,
      },
    });
    $.export("$summary", this.socialMediaStudio.summarize("Successfully ran \"Create Auto-Share Rule\"", response));
    return response;
  },
};
