import app from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-list-pipelines",
  name: "List Pipelines",
  description: "Lists the sales pipelines in the Pipedrive account, with the id and name of each. Use it to get the pipeline id that **List Stages** takes, or to pick the `pipelineId` for **Add Deal** or **Update Deal**. To get the stages inside a pipeline, use **List Stages** instead; this action does not return stages. Returns an array of objects with `id`, `name`, `order_nr` and `active`, in display order, up to `maxResults` pipelines (default 100). Example: maxResults=`10` → `[{\"id\": 1, \"name\": \"Enterprise Sales\", \"order_nr\": 1, \"active\": true}]`. [See the documentation](https://developers.pipedrive.com/docs/api/v2/Pipelines#getPipelines)",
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
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "The maximum number of pipelines to return, e.g. `50`. Defaults to 100.",
      default: 100,
      optional: true,
    },
  },
  async run({ $ }) {
    const pipelines = [];
    let cursor;
    do {
      const {
        data = [],
        additional_data: additionalData,
      } = await this.app.getPipelines({
        limit: Math.min(500, this.maxResults - pipelines.length),
        cursor,
      });
      pipelines.push(...data);
      cursor = additionalData?.next_cursor;
    } while (cursor && pipelines.length < this.maxResults);

    const results = pipelines.slice(0, this.maxResults).map(({
      id, name, order_nr, is_deleted,
    }) => ({
      id,
      name,
      order_nr,
      active: !is_deleted,
    }));

    $.export("$summary", `Found ${results.length} pipeline${results.length === 1
      ? ""
      : "s"}`);
    return results;
  },
};
