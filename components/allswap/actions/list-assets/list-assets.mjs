import allswap from "../../allswap.app.mjs";

export default {
  key: "allswap-list-assets",
  name: "List Supported Assets",
  description: "List supported blockchains and assets from AllSwap Partner API v2. [See the documentation](https://allswap.io/docs)",
  version: "0.0.1",
  type: "action",
  props: {
    allswap,
  },
  async run({ $ }) {
    const response = await this.allswap.listAssets({
      $,
    });
    $.export("$summary", "Successfully retrieved supported AllSwap assets");
    return response;
  },
};
