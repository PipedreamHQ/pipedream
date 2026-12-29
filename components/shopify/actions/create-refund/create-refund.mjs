import { ConfigurationError } from "@pipedream/platform";
import shopify from "../../shopify.app.mjs";

export default {
  key: "shopify-create-refund",
  name: "Create Refund",
  description: "Create a refund on an existing order. Run **Search for Orders** first to obtain the order GID and the line item GIDs to refund. [See the documentation](https://shopify.dev/docs/api/admin-graphql/latest/mutations/refundCreate)",
  version: "0.1.0",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    shopify,
    orderId: {
      type: "string",
      label: "Order ID",
      description: "The GID of the order to refund, e.g. `gid://shopify/Order/820982911946154508`. Run **Search for Orders** first to find the order ID.",
    },
    refundLineItems: {
      type: "string",
      label: "Refund Line Items",
      description: "Optional JSON array of line items to refund. Each object: `lineItemId` (GID, required), `quantity` (int, required), `restockType` (one of `CANCEL`, `NO_RESTOCK`, `RETURN`), `locationId` (GID, omit when `NO_RESTOCK`). Example: `[{\"lineItemId\":\"gid://shopify/LineItem/866550311766439020\",\"quantity\":1,\"restockType\":\"RETURN\"}]`. Run **Search for Orders** to find line item GIDs.",
      optional: true,
    },
    notify: {
      type: "boolean",
      label: "Notify Customer",
      description: "Whether to send a refund notification to the customer.",
      optional: true,
    },
    note: {
      type: "string",
      label: "Note",
      description: "An optional note attached to the refund.",
      optional: true,
    },
    idempotencyKey: {
      type: "string",
      label: "Idempotency Key",
      description: "A unique key for this refund request, e.g. `550e8400-e29b-41d4-a716-446655440000`. Retrying with the same key returns the original refund instead of creating another one. Defaults to a UUID generated for this invocation; retries within the invocation reuse it, but separate runs generate a new key, so provide the same key across runs to deduplicate the same refund request. Shopify keeps a key for 24 hours after the original request; after that, the same key creates a new refund, so check the order for an existing refund before retrying.",
      optional: true,
    },
  },
  async run({ $ }) {
    let refundLineItems;
    if (this.refundLineItems) {
      try {
        refundLineItems = JSON.parse(this.refundLineItems);
      } catch {
        throw new ConfigurationError("**Refund Line Items** must be a valid JSON array, e.g. `[{\"lineItemId\":\"gid://shopify/LineItem/866550311766439020\",\"quantity\":1,\"restockType\":\"RETURN\"}]`");
      }
      if (!Array.isArray(refundLineItems)) {
        throw new ConfigurationError("**Refund Line Items** must be a valid JSON array, e.g. `[{\"lineItemId\":\"gid://shopify/LineItem/866550311766439020\",\"quantity\":1,\"restockType\":\"RETURN\"}]`");
      }
    }

    const input = {
      orderId: this.orderId,
      notify: this.notify,
      note: this.note,
      refundLineItems,
    };

    const response = await this.shopify.createRefund({
      input,
      key: this.idempotencyKey,
    });

    if (response.refundCreate.userErrors?.length) {
      throw new Error(response.refundCreate.userErrors.map(({ message }) => message).join(", "));
    }

    $.export("$summary", `Successfully created refund ${response.refundCreate.refund.id} on order ${this.orderId}`);
    return response;
  },
};
