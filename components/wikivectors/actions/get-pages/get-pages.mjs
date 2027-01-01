import wikivectors from "../../wikivectors.app.mjs";
import {
  cleanObject,
  normalizeStringList,
  validateAsOf,
} from "../../common/utils.mjs";

export default {
  key: "wikivectors-get-pages",
  name: "Get Pages",
  description: "Fetch English Wikipedia pages by exact title or Wikidata ID, optionally including full text or a historical date snapshot. [See the documentation](https://wikivectors.com/docs)",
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
    titles: {
      propDefinition: [
        wikivectors,
        "titles",
      ],
    },
    wikidataIds: {
      propDefinition: [
        wikivectors,
        "wikidataIds",
      ],
    },
    full: {
      propDefinition: [
        wikivectors,
        "full",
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
    const titles = normalizeStringList(this.titles);
    const wikidataIds = normalizeStringList(this.wikidataIds);
    const hasTitles = titles.length > 0;
    const hasWikidataIds = wikidataIds.length > 0;
    if (hasTitles === hasWikidataIds) {
      throw new Error("Provide either Page Titles or Wikidata IDs, not both.");
    }
    const asOf = validateAsOf(this.asOf);
    const response = await this.wikivectors.getPages({
      $,
      data: cleanObject({
        titles: hasTitles
          ? titles
          : undefined,
        wikidata_ids: hasWikidataIds
          ? wikidataIds
          : undefined,
        full: this.full,
        as_of: asOf,
      }),
    });
    const pages = Array.isArray(response?.pages)
      ? response.pages
      : [];
    const foundCount = pages.filter((page) => page?.found === true).length;
    const missingCount = pages.length - foundCount;
    const summary = missingCount > 0
      ? `Retrieved ${foundCount} Wikipedia page(s) (${missingCount} not found)`
      : `Retrieved ${foundCount} Wikipedia page(s)`;
    $.export("$summary", summary);
    return response;
  },
};
