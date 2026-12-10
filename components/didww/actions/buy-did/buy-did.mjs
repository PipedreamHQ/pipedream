import didww from "../../didww.app.mjs";
import { flatten } from "../../common/utils.mjs";

export default {
  key: "didww-buy-did",
  name: "Buy DID",
  description: "Order phone numbers (DIDs) from a DID group SKU. **This charges your DIDWW balance** (setup fee plus a monthly fee). An SKU with 0 included channels cannot carry calls until capacity is added. [See the documentation](https://doc.didww.com/api3/examples/buy-dids.html)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    didww,
    countryId: {
      propDefinition: [
        didww,
        "countryId",
      ],
    },
    didGroupId: {
      propDefinition: [
        didww,
        "didGroupId",
        ({ countryId }) => ({
          countryId,
        }),
      ],
    },
    skuId: {
      propDefinition: [
        didww,
        "skuId",
        ({ didGroupId }) => ({
          didGroupId,
        }),
      ],
    },
    quantity: {
      type: "integer",
      label: "Quantity",
      description: "How many numbers to order.",
      default: 1,
      min: 1,
    },
    allowBackOrdering: {
      type: "boolean",
      label: "Allow Back Ordering",
      description: "If the DID group has too few numbers in stock, place the order anyway: it is charged now and the missing numbers are added to your account when they become available. If `false` (default), an out-of-stock order is rejected and nothing is charged.",
      optional: true,
      default: false,
    },
  },
  async run({ $ }) {
    let response;
    try {
      response = await this.didww.createOrder({
        $,
        data: {
          data: {
            type: "orders",
            attributes: {
              allow_back_ordering: this.allowBackOrdering,
              items: [
                {
                  type: "did_order_items",
                  attributes: {
                    sku_id: this.skuId,
                    qty: this.quantity,
                  },
                },
              ],
            },
          },
        },
      });
    } catch (error) {
      if (/exceeds available DIDs count/i.test(error.message)) {
        throw new Error(`This DID group does not have ${this.quantity} number(s) in stock, so nothing was ordered or charged. Choose another DID group, lower the quantity, or enable **Allow Back Ordering**. (${error.message})`);
      }
      throw error;
    }
    const order = flatten(response.data);
    $.export("$summary", `Created order ${order.reference} (${order.status}, amount ${order.amount})`);
    return order;
  },
};
