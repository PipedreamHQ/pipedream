import zebracat from "../../zebracat.app.mjs";

export default {
  key: "zebracat-list-videos",
  name: "List Videos",
  description: "List your Zebracat videos, newest first, with each video's `task_id`, status and MP4 link once made. Use a `task_id` from here with **Get Video**, **Get Video Quote** or **Generate Video**. [See the documentation](https://api.zebracat.ai/docs/reference/videos.md)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    zebracat,
    status: {
      type: "string",
      label: "Status",
      description: "Only list videos with this status, e.g. `completed`. Leave empty to list all.",
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "The most videos to return, from 1 to 100, e.g. `20`. Defaults to `20`.",
      min: 1,
      max: 100,
      optional: true,
    },
    offset: {
      type: "integer",
      label: "Offset",
      description: "How many of the newest videos to skip, e.g. `20` for the second page of 20. Defaults to `0`.",
      min: 0,
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.zebracat.listVideos({
      $,
      params: {
        status: this.status,
        limit: this.limit,
        offset: this.offset,
      },
    });
    const count = response.videos?.length ?? 0;
    $.export("$summary", `Found ${count} video${count === 1
      ? ""
      : "s"}`);
    return response;
  },
};
