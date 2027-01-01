import wikivectors from "../../wikivectors.app.mjs";
import {
  cleanObject,
  validateAsOf,
} from "../../common/utils.mjs";

export default {
  key: "wikivectors-get-page-facts",
  name: "Get Page Facts",
  description: "Retrieve structured infobox facts from an English Wikipedia page with revision attribution. [See the documentation](https://wikivectors.com/docs)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    wikivectors,
    title: {
      propDefinition: [
        wikivectors,
        "title",
      ],
    },
    asOf: {
      propDefinition: [
        wikivectors,
        "asOf",
      ],
    },
  },
  async run({ $ }) {
    const title = typeof this.title === "string"
      ? this.title.trim()
      : "";
    if (!title) {
      throw new Error("Page Title is required.");
    }
    const asOf = validateAsOf(this.asOf);
    const response = await this.wikivectors.getPageFacts({
      $,
      title,
      params: cleanObject({
        as_of: asOf,
      }),
    });
    const displayTitle = response?.title || title;
    const status = response?.status;
    let summary = `Retrieved infobox facts for "${displayTitle}"`;
    if (status === "none") {
      summary = `No infobox facts found for "${displayTitle}"`;
    } else if (status === "pending") {
      summary = `Infobox extraction pending for "${displayTitle}"; call again shortly`;
    }
    $.export("$summary", summary);
    return response;
  },
};
