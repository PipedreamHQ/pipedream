import screvi from "../../screvi.app.mjs";

export default {
  key: "screvi-list-tags",
  name: "List Tags",
  description: "List every tag in your Screvi library, with how many highlights and articles carry each one. Use it to find tag names for **Search Highlights**, **List Articles**, **Save Link** and **Update Article**. [See the documentation](https://screvi.com/docs/api/public-api)",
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
  },
  async run({ $ }) {
    const { data } = await this.screvi.listTags({
      $,
    });

    $.export("$summary", `Found ${data.length} tag${data.length === 1
      ? ""
      : "s"}`);

    return data;
  },
};
