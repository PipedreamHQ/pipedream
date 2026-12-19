import leadboxer from "../../leadboxer.app.mjs";

export default {
  key: "leadboxer-get-credit-balance",
  name: "Get Credit Balance",
  description: "Get the remaining credits of your LeadBoxer account. Free. [See the documentation](https://developers.leadboxer.com/reference/getavailablecreditgrants)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    leadboxer,
  },
  async run({ $ }) {
    const response = await this.leadboxer.getCreditBalance({
      $,
    });
    $.export("$summary", "Successfully retrieved credit balance");
    return response;
  },
};
