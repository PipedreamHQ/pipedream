import allswap from "../../allswap.app.mjs";

export default {
  key: "allswap-preview-quote",
  name: "Preview Swap Quote",
  description: "Preview a non-custodial cross-chain swap quote via AllSwap Partner API v2. [See the documentation](https://allswap.io/docs)",
  version: "0.0.1",
  type: "action",
  props: {
    allswap,
    fromAssetId: {
      propDefinition: [
        allswap,
        "fromAssetId",
      ],
    },
    toAssetId: {
      propDefinition: [
        allswap,
        "toAssetId",
      ],
    },
    amount: {
      propDefinition: [
        allswap,
        "amount",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.allswap.previewQuote({
      $,
      data: {
        fromAssetId: this.fromAssetId,
        toAssetId: this.toAssetId,
        amount: this.amount,
      },
    });
    $.export("$summary", `Previewed AllSwap quote from ${this.fromAssetId} to ${this.toAssetId}`);
    return response;
  },
};
