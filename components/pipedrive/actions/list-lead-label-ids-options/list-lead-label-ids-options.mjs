import pipedrive from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-list-lead-label-ids-options",
  name: "List Lead Label IDs Options",
  description: "Lists the labels that can be put on leads in Pipedrive, with each label's ID and name. Use it to get the label UUIDs that **Add Lead** and **Update Lead** take as label IDs, or that **Add Labels** and **Remove Labels** take for leads. For person, organization or deal labels use **List Person Label IDs Options**, **List Organization Label IDs Options** or **List Deal Label IDs Options** instead. Takes no input. Returns an array of `{label, value}` objects where `value` is the label UUID; the array is empty when the account has no lead labels. Example: no input → `[{\"label\": \"Hot\", \"value\": \"f08b42a0-4e75-11ea-9643-03698ef1cfd6\"}]`. [See the documentation](https://developers.pipedrive.com/docs/api/v1/LeadLabels#getLeadLabels)",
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
    const options = await pipedrive.propDefinitions.leadLabelIds.options.call(this.pipedrive);
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
