import app from "../../dovetail.app.mjs";
import { DOVETAIL_SEARCH_TYPES } from "../../common/constants.mjs";

export default {
  key: "dovetail-search-workspace",
  name: "Search Workspace",
  description: "Search a Dovetail workspace by keyword across highlights, notes, insights, projects, folders, tags, themes, channels, dashboards, agents and people."
    + " Use to find research evidence for a topic or hypothesis."
    + " To browse or filter projects by title or folder, use **List Projects**; for one project's overview use **Get Project**."
    + " Matches titles and content; returns one page only (default 20 items): for more, call again with `offset` raised by `limit`."
    + " Returns one array per type (e.g. `highlights`, `notes`, `insights`, `projects`) plus counts; items carry id, title and preview text."
    + " Example: query=`onboarding friction`, types=[`HIGHLIGHT`,`NOTE`], sortBy=`UPDATED` → matching highlights and notes, most recently updated first."
    + " [See the documentation](https://developers.dovetail.com/reference/post_v2-search)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    query: {
      type: "string",
      label: "Query",
      description: "Text to search for, up to 512 characters, e.g. `onboarding friction`.",
    },
    types: {
      type: "string[]",
      label: "Types",
      description: "Restrict results to these content types, e.g. `[\"HIGHLIGHT\",\"NOTE\"]`. Leave empty to search all types.",
      options: DOVETAIL_SEARCH_TYPES,
      optional: true,
    },
    locationIds: {
      type: "string[]",
      label: "Location IDs",
      description: "Only return content located in these project or folder IDs, e.g. `[\"1A2B3C4D5E6F7G8H9I0J1K\"]`. Use **List Projects** to find project IDs.",
      optional: true,
    },
    sortBy: {
      type: "string",
      label: "Sort By",
      description: "Field to sort by, e.g. `UPDATED`. Defaults to `RELEVANCE`.",
      options: [
        "RELEVANCE",
        "CREATED",
        "UPDATED",
      ],
      optional: true,
    },
    sortDirection: {
      type: "string",
      label: "Sort Direction",
      description: "Sort direction, e.g. `DESC`. Defaults to `DESC`.",
      options: [
        "DESC",
        "ASC",
      ],
      optional: true,
    },
    includeArchived: {
      type: "boolean",
      label: "Include Archived",
      description: "Whether to include archived items, e.g. `false`. Defaults to false.",
      optional: true,
    },
    limit: {
      propDefinition: [
        app,
        "pageLimit",
      ],
      description: "Maximum number of items to return, from 1 to 100, e.g. `20`. Defaults to 20.",
    },
    offset: {
      type: "integer",
      label: "Offset",
      description: "Number of items to skip, for paging, e.g. `0`. Use the previous offset plus the limit to get the next page.",
      min: 0,
      optional: true,
    },
  },
  async run({ $ }) {
    const options = {
      query: this.query,
    };
    if (this.types?.length) options.types = this.types;
    if (this.locationIds?.length) {
      options.location = {
        method: "LOCATED_IN",
        value: this.locationIds,
      };
    }
    if (this.sortBy || this.sortDirection) {
      options.sort = {
        by: this.sortBy || "RELEVANCE",
        direction: this.sortDirection || "DESC",
      };
    }
    if (this.includeArchived) options.archived = true;

    const data = {
      options,
      limit: this.limit ?? 20,
      offset: this.offset ?? 0,
    };

    const response = await this.app.searchWorkspace({
      $,
      data,
    });
    $.export("$summary", `Searched workspace for "${this.query}"`);
    return response;
  },
};
