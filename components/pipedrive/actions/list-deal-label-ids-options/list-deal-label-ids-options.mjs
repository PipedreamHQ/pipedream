import app from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-list-deal-label-ids-options",
  name: "List Deal Label IDs Options",
  description: "Lists the labels that can be put on deals in Pipedrive, with each label's id and name. Use it to get the label ids that **Add Deal** takes as `labelIds`, or that **Add Labels** and **Remove Labels** take for deals. For person, organization or lead labels use **List Person Label IDs Options**, **List Organization Label IDs Options** or **List Lead Label IDs Options** instead. Returns an array of `{label, value}` objects where `value` is the label id; the array is empty when the account has no deal labels. Example: no input → `[{\"label\": \"Hot\", \"value\": 5}]`. [See the documentation](https://developers.pipedrive.com/docs/api/v1/DealFields#getDealFields)",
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
  },
  async run({ $ }) {
    const { data = [] } = await this.app.getDealCustomFields();
    const labelField = data.find(({ key }) => key === "label");
    const options = (labelField?.options || []).map(({
      id: value, label,
    }) => ({
      label,
      value,
    }));

    $.export("$summary", `Found ${options.length} deal label${options.length === 1
      ? ""
      : "s"}`);
    return options;
  },
};
