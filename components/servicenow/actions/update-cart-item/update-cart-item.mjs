import { ConfigurationError } from "@pipedream/platform";
import servicenow from "../../servicenow.app.mjs";
import {
  collectCartItems, parseObject, sysId,
} from "../../common/utils.mjs";

export default {
  key: "servicenow-update-cart-item",
  name: "Update Cart Item",
  description: "Change the quantity, requested-for user or variables of a line already in the current user's cart, without removing and re-adding it. Run **View Cart** first to get the `cart_item` id; to add a new line use **Add Item to Cart**, to remove one use **Delete Cart Item**. Quantity and variables you leave out keep their current value: they are read from the line first and sent back, because ServiceNow requires them on every update. Masked variables can't be read, so pass a mandatory one again in `variables`. ServiceNow offers no revision check on cart lines, so a concurrent change to the same line can be overwritten. Provide at least one of `quantity`, `requestedFor`, `variables`. Returns the whole cart, grouped by recurring frequency (`none`, `monthly`, `yearly`…); the updated line is in its group's `items`, with its `cart_item_id`, `quantity`, price and variables. Example: cartItemId=`0f3b2e2e1b223010d3f5a6c1cd4bcb12`, quantity=3 → the cart, with that line at quantity 3. [See the documentation](https://www.servicenow.com/docs/r/api-reference/rest-apis/c_ServiceCatalogAPI.html#title_service-catalog-PUT-cart-cart_item_id)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    servicenow,
    cartItemId: {
      propDefinition: [
        servicenow,
        "cartItemId",
      ],
    },
    // Local on purpose: the shared `quantity` propDefinition defaults to 1, which
    // would reset the line's quantity on every update that only changes other fields.
    quantity: {
      type: "integer",
      label: "Quantity",
      description: "New quantity for the cart line (maps to `sysparm_quantity`). Min 1. Leave empty to keep the current quantity. Example: `3`.",
      min: 1,
      optional: true,
    },
    requestedFor: {
      propDefinition: [
        servicenow,
        "requestedFor",
      ],
    },
    variables: {
      propDefinition: [
        servicenow,
        "variables",
      ],
      description: "JSON object of variable name-value pairs to change; unlisted variables keep their value. Run **Get Catalog Item Variables** for valid names. For an attachment variable, set the value to the `sys_id` returned by **Upload Attachment** (table `sc_cart_item`, record id this cart item). Example: `{\"justification\": \"Laptop refresh\"}`.",
    },
  },
  async run({ $ }) {
    const cartItemId = sysId(this.cartItemId, "cartItemId");
    const variables = parseObject(this.variables);
    const changes = [
      this.quantity && "quantity",
      this.requestedFor && "requestedFor",
      Object.keys(variables ?? {}).length && "variables",
    ].filter(Boolean);

    if (!changes.length) {
      throw new ConfigurationError("Set at least one of `quantity`, `requestedFor` or `variables` to update.");
    }

    // ServiceNow rejects an update without the quantity or any mandatory variable,
    // so send the line's current values with the changes on top.
    let quantity = this.quantity;
    if (!quantity) {
      const cart = await this.servicenow.getCart({
        $,
      });
      quantity = collectCartItems(cart)
        .find((item) => item.cart_item_id === cartItemId)?.quantity;
      if (!quantity) {
        throw new ConfigurationError(`Cart item \`${cartItemId}\` isn't in the current user's cart. Run **View Cart** to find its \`cart_item_id\`.`);
      }
    }
    const currentVariables = await this.servicenow.getCartItemVariables({
      $,
      cartItemId,
    });

    const response = await this.servicenow.updateCartItem({
      $,
      cartItemId,
      data: {
        sysparm_quantity: String(quantity),
        ...(this.requestedFor && {
          sysparm_requested_for: this.requestedFor,
        }),
        variables: {
          ...currentVariables,
          ...variables,
        },
      },
    });

    $.export("$summary", `Updated cart item ${cartItemId} (${changes.join(", ")})`);

    return response;
  },
};
