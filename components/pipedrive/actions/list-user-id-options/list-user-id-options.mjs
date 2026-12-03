import pipedrive from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-list-user-id-options",
  name: "List User ID Options",
  description: "Lists the users (team members) of the Pipedrive company account, with each user's ID and name. Use it to get the user ID that other actions take as an owner or user, such as `ownerId` in **Add Deal**, **Update Deal**, **Add Person**, **Update Person** and **Add Organization**, or `userId` in **Search Notes**. Takes no input and returns every user, active or not. Returns an array of `{label, value}` objects where `label` is the user's name and `value` is the numeric user ID. Example: no input → `[{\"label\": \"Alex Kim\", \"value\": 12345678}]`. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Users#getUsers)",
  version: "0.0.3",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    pipedrive,
  },
  async run({ $ }) {
    const options = await pipedrive.propDefinitions.userId.options.call(this.pipedrive);
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
