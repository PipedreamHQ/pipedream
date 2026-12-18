import { ConfigurationError } from "@pipedream/platform";
import servicenow from "../../servicenow.app.mjs";
import {
  parseObject, sysId,
} from "../../common/utils.mjs";

export default {
  key: "servicenow-update-cart-item",
  name: "Update Cart Item",
  description: "Change the quantity, requested-for user or variables of a line already in the current user's cart, without removing and re-adding it. Run **View Cart** first to get the `cart_item` id; to add a new line use **Add Item to Cart**, to remove one use **Delete Cart Item**. Fields you leave out keep their current value. ServiceNow offers no revision check on cart lines, so a concurrent change to the same line can be overwritten. Provide at least one of `quantity`, `requestedFor`, `variables`. Returns the updated cart line with its `cart_item_id`, price and variables. Example: cartItemId=`0f3b2e2e1b223010d3f5a6c1cd4bcb12`, quantity=3 → the cart line with quantity 3. [See the documentation](https://www.servicenow.com/docs/r/api-reference/rest-apis/c_ServiceCatalogAPI.html#title_service-catalog-PUT-cart-cart_item_id)",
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
      variables && "variables",
    ].filter(Boolean);

    if (!changes.length) {
      throw new ConfigurationError("Set at least one of `quantity`, `requestedFor` or `variables` to update.");
    }

    const response = await this.servicenow.updateCartItem({
      $,
      cartItemId,
      data: {
        ...(this.quantity && {
          sysparm_quantity: String(this.quantity),
        }),
        ...(this.requestedFor && {
          sysparm_requested_for: this.requestedFor,
        }),
        ...(variables && {
          variables,
        }),
      },
    });

    $.export("$summary", `Updated cart item ${cartItemId} (${changes.join(", ")})`);

    return response;
  },
};
