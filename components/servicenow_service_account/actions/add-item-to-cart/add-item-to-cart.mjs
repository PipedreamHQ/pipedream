import { ConfigurationError } from "@pipedream/platform";
import action from "@pipedream/servicenow/actions/add-item-to-cart/add-item-to-cart.mjs";
import { parseObject } from "@pipedream/servicenow/common/utils.mjs";
import { wrapAction } from "../../common/utils.mjs";

const SYS_ID_PATTERN = /^[0-9a-f]{32}$/i;

function assertOptionalSysId(value, label) {
  const sysId = String(value ?? "").trim();
  if (sysId && !SYS_ID_PATTERN.test(sysId)) {
    throw new ConfigurationError(`${label} must be a 32-character hexadecimal sys_id.`);
  }
  return sysId;
}

function scalar(value) {
  return value && typeof value === "object"
    ? value.value ?? value.display_value ?? value.sys_id
    : value;
}

function catalogCartItems(payload) {
  const found = [];
  const visit = (node) => {
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    if (!node || typeof node !== "object") {
      return;
    }
    const cartItemId = scalar(node.cart_item_id ?? node.cartItemId);
    if (cartItemId) {
      found.push({
        cartItemId: String(cartItemId),
        catalogItemId: String(scalar(node.catalog_item_id ?? node.item_id ?? node.cat_item) ?? ""),
      });
    }
    Object.values(node).forEach(visit);
  };
  visit(payload);
  return found;
}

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

const actionWithCartName = {
  ...action,
  props: {
    ...action.props,
    cartName: {
      type: "string",
      label: "Cart Name",
      description: "Leave empty to use the integration user's default cart. Set it only when the named cart is checked out server-side, for example by a scripted REST API using `sn_sc.CartJS` that runs as the same integration user: **View Cart**, **Checkout Cart** and **Submit Cart Order** cannot view or submit a named cart. Example: `cart_plan_42`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const cartName = this.cartName?.trim();
    const itemGuid = assertOptionalSysId(this.itemGuid, "Reserved Item GUID");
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
    const matching = catalogCartItems(response).filter(
      (item) => !item.catalogItemId || item.catalogItemId === this.catalogItemSysId,
    );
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

export default wrapAction(actionWithCartName, {
  key: "servicenow_service_account-add-item-to-cart",
  version: "0.1.2",
  description: "Add a ServiceNow catalog item to the integration user's cart (one cart shared by every session of this integration user, so concurrent sessions can add, remove, or submit each other's items). Run **Search Catalog Items** to find the item `sys_id` and **Get Catalog Item Variables** to learn which variable names to supply. After adding items, use **View Cart**, then **Checkout Cart** or **Submit Cart Order** to submit. Leave `cartName` empty for that flow: those actions only work on the default cart. [See the documentation](https://www.servicenow.com/docs/r/zurich/api-reference/rest-apis/c_ServiceCatalogAPI.html)",
});
