import app from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-list-stages",
  name: "List Stages",
  description: "Lists the deal stages in the Pipedrive account, optionally only those of one pipeline. Use it to get the stage id that **Add Deal** or **Update Deal** takes as `stageId`; a stage already belongs to one pipeline, so the deal's pipeline follows from it. To get pipeline ids, use **List Pipelines** first; this action does not list pipelines. Returns an array of objects with `id`, `name`, `pipeline_id`, `order_nr` and `deal_probability`, up to `maxResults` stages (default 100). Example: pipelineId=`2` → `[{\"id\": 7, \"name\": \"Qualified\", \"pipeline_id\": 2, \"order_nr\": 1, \"deal_probability\": 20}]`. [See the documentation](https://developers.pipedrive.com/docs/api/v2/Stages#getStages)",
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
    pipelineId: {
      type: "integer",
      label: "Pipeline ID",
      description: "Only return stages of this pipeline, e.g. `2`. Use **List Pipelines** to get it. Omit to return stages of all pipelines.",
      optional: true,
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "The maximum number of stages to return, e.g. `50`. Defaults to 100.",
      default: 100,
      optional: true,
    },
  },
  async run({ $ }) {
    const stages = [];
    let cursor;
    do {
      const {
        data = [],
        additional_data: additionalData,
      } = await this.app.getStages({
        pipeline_id: this.pipelineId,
        limit: Math.min(500, this.maxResults - stages.length),
        cursor,
      });
      stages.push(...data);
      cursor = additionalData?.next_cursor;
    } while (cursor && stages.length < this.maxResults);

    const results = stages.slice(0, this.maxResults).map(({
      id, name, pipeline_id, order_nr, deal_probability,
    }) => ({
      id,
      name,
      pipeline_id,
      order_nr,
      deal_probability,
    }));

    $.export("$summary", `Found ${results.length} stage${results.length === 1
      ? ""
      : "s"}`);
    return results;
  },
};
