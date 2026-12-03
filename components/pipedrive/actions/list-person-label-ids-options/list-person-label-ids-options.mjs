import pipedrive from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-list-person-label-ids-options",
  name: "List Person Label IDs Options",
  description: "Lists the labels that can be put on persons in Pipedrive, with each label's ID and name. Use it to get the label IDs that **Add Person** takes, or that **Add Labels** and **Remove Labels** take for persons. For organization, lead or deal labels use **List Organization Label IDs Options**, **List Lead Label IDs Options** or **List Deal Label IDs Options** instead. Takes no input. Returns an array of `{label, value}` objects where `value` is the numeric label ID; the array is empty when the account has no person labels. Example: no input → `[{\"label\": \"Decision maker\", \"value\": 12}]`. [See the documentation](https://developers.pipedrive.com/docs/api/v1/PersonFields#getPersonFields)",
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
    const options = await pipedrive.propDefinitions.personLabelIds.options
      .call(this.pipedrive);
    $.export("$summary", `Successfully retrieved ${options.length} option${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
