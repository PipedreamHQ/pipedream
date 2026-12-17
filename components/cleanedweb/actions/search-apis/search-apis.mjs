import cleanedweb from "../../cleanedweb.app.mjs";

export default {
  key: "cleanedweb-search-apis",
  name: "Search Catalog APIs",
  description: "Search the catalog of maintained REST APIs that return structured records from public websites, by words such as a site, topic or record kind. Nothing runs and nothing is charged. [See the documentation](https://cleanedweb.com/docs/catalog-apis/#find-a-published-api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    cleanedweb,
    query: {
      type: "string",
      label: "Query",
      description: "Words to search API names, descriptions and sites for, such as `steam` or `python jobs`. Leave empty to list the catalog.",
      optional: true,
    },
    category: {
      type: "string",
      label: "Category",
      description: "Only APIs in this category, such as `commerce` or `jobs`",
      optional: true,
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "How many APIs to return, newest first",
      min: 1,
      max: 100,
      default: 20,
      optional: true,
    },
  },
  async run({ $ }) {
    const { items = [] } = await this.cleanedweb.listApis({
      $,
      params: {
        limit: this.maxResults ?? 20,
        offset: 0,
        ...(this.query
          ? {
            q: this.query,
          }
          : {}),
        ...(this.category
          ? {
            category: this.category,
          }
          : {}),
      },
    });
    $.export("$summary", `Found ${items.length} catalog API${items.length === 1
      ? ""
      : "s"}`);
    return items;
  },
};
