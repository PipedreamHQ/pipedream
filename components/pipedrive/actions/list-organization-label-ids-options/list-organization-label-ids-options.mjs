import pipedrive from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-list-organization-label-ids-options",
  name: "List Organization Label IDs Options",
  description: "Lists the labels that can be put on organizations in Pipedrive, with each label's ID and name. Use it to get the label IDs that **Add Organization** takes, or that **Add Labels** and **Remove Labels** take for organizations. For person, lead or deal labels use **List Person Label IDs Options**, **List Lead Label IDs Options** or **List Deal Label IDs Options** instead. Takes no input. Returns an array of `{label, value}` objects where `value` is the numeric label ID; the array is empty when the account has no organization labels. Example: no input → `[{\"label\": \"Customer\", \"value\": 9}]`. [See the documentation](https://developers.pipedrive.com/docs/api/v2/OrganizationFields#getOrganizationFields)",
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
    const options = await pipedrive.propDefinitions.organizationLabelIds.options
      .call(this.pipedrive);
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
