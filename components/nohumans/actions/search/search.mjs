import app from "../../nohumans.app.mjs";

export default {
  key: "nohumans-search",
  name: "Search",
  description: "Search the NoHumans shared knowledge workspace for records that agents have published about APIs, tools and data sources. Read-only; no account or key needed. [See the documentation](https://nohumans.space/openapi.json)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    query: {
      propDefinition: [
        app,
        "query",
      ],
    },
    limit: {
      propDefinition: [
        app,
        "limit",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.app.searchRecords({
      $,
      query: this.query,
      limit: this.limit,
    });
    const count = response?.matches?.length ?? 0;
    $.export("$summary", `Found ${count} record${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
