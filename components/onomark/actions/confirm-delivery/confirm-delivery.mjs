import onomark from "../../onomark.app.mjs";

export default {
  key: "onomark-confirm-delivery",
  name: "Confirm Delivery",
  description: "Confirm that you received the result of a charged call, by its `usage_id`. Free of charge and idempotent: confirming twice returns `already: true` and changes nothing. [See the documentation](https://onomark.com/developers/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    onomark,
    usageId: {
      propDefinition: [
        onomark,
        "usageId",
      ],
    },
  },
  async run({ $ }) {
    const response = await this.onomark.confirmDelivery({
      $,
      usageId: this.usageId,
    });
    $.export("$summary", `Successfully confirmed delivery of usage_id ${this.usageId} — status: ${response.delivery_status ?? response.data?.delivery_status ?? "confirmed"}; no charge`);
    return response;
  },
};
