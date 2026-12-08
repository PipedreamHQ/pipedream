import didww from "../../didww.app.mjs";
import { flatten } from "../../common/utils.mjs";

export default {
  key: "didww-list-countries",
  name: "List Countries",
  description: "List the countries in the DIDWW catalog, with the `id` to pass to **Search Coverage** as **Country**. [See the documentation](https://doc.didww.com/api3/2026-11-19/coverage-resources/countries/get-countries.html)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    didww,
    name: {
      type: "string",
      label: "Name",
      description: "Only return countries whose name contains this text, case-insensitive, e.g. `germany`.",
      optional: true,
    },
    onlyAvailable: {
      type: "boolean",
      label: "Only Available",
      description: "Only return countries that have numbers available to buy.",
      default: true,
    },
  },
  async run({ $ }) {
    const params = {
      sort: "name",
    };
    if (this.onlyAvailable) {
      params["filter[is_available]"] = true;
    }
    // The countries endpoint is not paginated: it returns every country at once.
    const { data } = await this.didww.listCountries({
      $,
      params,
    });
    const query = this.name?.trim().toLowerCase();
    const countries = data
      .map(flatten)
      .filter((country) => !query || country.name.toLowerCase().includes(query));

    $.export("$summary", `Found ${countries.length} countr${countries.length === 1
      ? "y"
      : "ies"}`);
    return countries;
  },
};
