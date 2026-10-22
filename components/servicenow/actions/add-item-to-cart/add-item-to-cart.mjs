import { ConfigurationError } from "@pipedream/platform";
import servicenow from "../../servicenow.app.mjs";
import {
  assertSysId,
  catalogCartItems,
  parseObject,
} from "../../common/utils.mjs";

function enrichedResponse(response, cartItemId) {
  const body = response && typeof response === "object" && !Array.isArray(response)
    ? response
    : {
      result: response,
    };
  return cartItemId
    ? {
      ...body,
      cart_item_id: cartItemId,
    }
    : body;
}

export default {
  key: "servicenow-add-item-to-cart",
  name: "Add Item to Cart",
  description: "Add a ServiceNow catalog item to the current user's cart. Run **Search Catalog Items** to find the item `sys_id` and **Get Catalog Item Variables** to learn which variable names to supply. After adding items, use **View Cart**, then **Checkout Cart** or **Submit Cart Order** to submit. Leave `cartName` empty for that flow: those actions only work on the default cart. [See the documentation](https://www.servicenow.com/docs/r/zurich/api-reference/rest-apis/c_ServiceCatalogAPI.html)",
  version: "0.1.3",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    servicenow,
    catalogItemSysId: {
      propDefinition: [
        servicenow,
        "catalogItemSysId",
      ],
      description: "The `sys_id` of the catalog item to add. Run **Search Catalog Items** first to find this value. Example: `e8d3d2f1c0a8016400e6b9e0f6e6f6e6`.",
    },
    quantity: {
      propDefinition: [
        servicenow,
        "quantity",
      ],
    },
    variables: {
      propDefinition: [
        servicenow,
        "variables",
      ],
    },
    requestedFor: {
      propDefinition: [
        servicenow,
        "requestedFor",
      ],
    },
    cartName: {
      type: "string",
      label: "Cart Name",
      description: "Leave empty to use the user's default cart. Set it only when the named cart is checked out server-side, for example by a scripted REST API using `sn_sc.CartJS`: **View Cart**, **Checkout Cart** and **Submit Cart Order** cannot view or submit a named cart. Example: `cart_plan_42`.",
      optional: true,
    },
    itemGuid: {
      propDefinition: [
        servicenow,
        "itemGuid",
      ],
    },
  },
  async run({ $ }) {
    const cartName = this.cartName?.trim();
    const itemGuid = assertSysId(this.itemGuid, "Reserved Item GUID", {
      optional: true,
      trim: true,
    });
    const cartBefore = cartName
      ? undefined
      : await this.servicenow.getCart({
        $,
      });
    const existingCartItemIds = new Set(
      catalogCartItems(cartBefore).map(({ cartItemId }) => cartItemId),
    );
    const response = await this.servicenow.addItemToCart({
      $,
      catalogItemSysId: this.catalogItemSysId,
      data: {
        sysparm_quantity: this.quantity,
        variables: parseObject(this.variables),
        sysparm_requested_for: this.requestedFor,
        ...(cartName && {
          sysparm_cart_name: cartName,
        }),
        ...(itemGuid && {
          sysparm_item_guid: itemGuid,
        }),
      },
    });

    const cart = cartName
      ? `cart ${cartName}`
      : "cart";
    if (cartName && !itemGuid) {
      $.export("$summary", `Successfully added catalog item ${this.catalogItemSysId} to ${cart}`);
      return response;
    }
    const isNewMatchingItem = (item) => (
      (!item.catalogItemId || item.catalogItemId === this.catalogItemSysId)
      && (!existingCartItemIds.has(item.cartItemId) || item.cartItemId === itemGuid)
    );
    let matching = catalogCartItems(response).filter(isNewMatchingItem);
    if (!cartName && (!matching.length || itemGuid)) {
      const cart = await this.servicenow.getCart({
        $,
      });
      matching = catalogCartItems(cart).filter(isNewMatchingItem);
    }
    const cartItemId = itemGuid
      ? matching.find((item) => item.cartItemId === itemGuid)?.cartItemId
      : matching.at(-1)?.cartItemId;
    if (itemGuid && cartItemId !== itemGuid) {
      throw new ConfigurationError(
        "ServiceNow did not honor the reserved item GUID; staged attachments were not submitted.",
      );
    }

    $.export(
      "$summary",
      `Successfully added catalog item ${this.catalogItemSysId} to ${cart}${cartItemId
        ? ` as ${cartItemId}`
        : ""}`,
    );

    return enrichedResponse(response, cartItemId);
  },
};
