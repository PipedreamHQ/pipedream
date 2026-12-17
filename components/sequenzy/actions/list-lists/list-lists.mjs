import sequenzy from "../../sequenzy.app.mjs";

export default {
  key: "sequenzy-list-lists",
  name: "List Lists",
  description: "Retrieve all subscriber lists in your Sequenzy workspace, including each list's ID, name, description, and subscriber counts. [See the documentation](https://docs.sequenzy.com/api-reference/lists/list)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    sequenzy,
  },
  async run({ $ }) {
    const response = await this.sequenzy.listLists({
      $,
    });

    const count = response?.lists?.length ?? 0;
    const noun = count === 1
      ? "list"
      : "lists";
    $.export("$summary", `Successfully retrieved ${count} ${noun}`);

    return response;
  },
};
