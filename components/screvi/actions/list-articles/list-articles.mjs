import screvi from "../../screvi.app.mjs";

export default {
  key: "screvi-list-articles",
  name: "List Articles",
  description: "List your saved articles, newest first, optionally filtered by status, text or tag. Use it to find an article's `id` for **Update Article**. [See the documentation](https://screvi.com/docs/api/public-api)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    screvi,
    homeStatus: {
      propDefinition: [
        screvi,
        "homeStatus",
      ],
      optional: true,
    },
    query: {
      type: "string",
      label: "Query",
      description: "Match against the title, author or domain. Example: `paulgraham.com`",
      optional: true,
    },
    tag: {
      propDefinition: [
        screvi,
        "tag",
      ],
      optional: true,
    },
    maxResults: {
      propDefinition: [
        screvi,
        "maxResults",
      ],
    },
  },
  async run({ $ }) {
    const articles = [];

    for await (const article of this.screvi.paginate({
      fn: (opts) => this.screvi.listArticles({
        $,
        ...opts,
      }),
      params: {
        home_status: this.homeStatus,
        q: this.query,
        tag: this.tag,
      },
      max: this.maxResults,
    })) {
      articles.push(article);
    }

    $.export("$summary", `Found ${articles.length} article${articles.length === 1
      ? ""
      : "s"}`);

    return articles;
  },
};
