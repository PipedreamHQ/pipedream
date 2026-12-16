import { ConfigurationError } from "@pipedream/platform";
import action from "@pipedream/servicenow/actions/add-item-to-cart/add-item-to-cart.mjs";
import {
  parseObject, sysId,
} from "@pipedream/servicenow/common/utils.mjs";
import {
  catalogCartItems, enrichedResponse, wrapAction,
} from "../../common/utils.mjs";

const CART_NAME_PATTERN = /^[A-Za-z0-9_-]+$/;

const actionWithCartName = {
  ...action,
  props: {
    ...action.props,
    cartName: {
      type: "string",
      label: "Cart Name",
      description: "Leave empty to use the integration user's default cart. Set it only when the named cart is checked out server-side, for example by a scripted REST API using `sn_sc.CartJS` that runs as the same integration user: **View Cart**, **Checkout Cart** and **Submit Cart Order** cannot view or submit a named cart. When Reserved Item GUID is set, use only letters, numbers, underscores, and hyphens. Example: `cart_plan_42`.",
      optional: true,
    },
    itemGuid: {
      type: "string",
      label: "Reserved Item GUID",
      description: "Optional caller-supplied `sys_id` reserved for this cart line and any staged attachments. ServiceNow must create the line with this exact ID. Example: `46a1c7d2e8f94b6c9a0d1e2f3a4b5c6d`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const cartName = this.cartName?.trim();
    const itemGuid = this.itemGuid
      ? sysId(this.itemGuid, "Reserved Item GUID")
      : "";
    if (itemGuid && cartName && !CART_NAME_PATTERN.test(cartName)) {
      throw new ConfigurationError("Cart Name may contain only letters, numbers, underscores, and hyphens.");
    }
    const existingCartItems = itemGuid && cartName
      ? await this.servicenow.getTableRecords({
        $,
        table: "sc_cart_item",
        params: {
          sysparm_query: `sys_id=${itemGuid}`,
          sysparm_fields: "sys_id,cat_item,cart",
          sysparm_limit: 2,
        },
      })
      : itemGuid
        ? await this.servicenow.getCart({
          $,
        })
        : [];
    const existingCartItemIds = new Set(
      catalogCartItems(existingCartItems).map(({ cartItemId }) => cartItemId),
    );
    if (itemGuid && existingCartItemIds.has(itemGuid)) {
      throw new ConfigurationError(
        "Reserved Item GUID already exists in the cart; use a new GUID for attachment staging.",
      );
    }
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
    if (!itemGuid) {
      $.export("$summary", `Successfully added catalog item ${this.catalogItemSysId} to ${cart}`);
      return response;
    }

    const cartAfter = cartName
      ? await this.servicenow.getTableRecords({
        $,
        table: "sc_cart_item",
        params: {
          sysparm_query: `sys_id=${itemGuid}^cart.name=${cartName}^cart.user=javascript:gs.getUserID()`,
          sysparm_fields: "sys_id,cat_item,cart",
          sysparm_limit: 2,
        },
      })
      : await this.servicenow.getCart({
        $,
      });
    const exact = catalogCartItems(cartAfter).filter(
      ({ cartItemId }) => cartItemId === itemGuid,
    );
    if (exact.length !== 1) {
      throw new ConfigurationError(
        "ServiceNow did not honor the reserved item GUID; staged attachments were not submitted.",
      );
    }

    $.export(
      "$summary",
      `Successfully added catalog item ${this.catalogItemSysId} to ${cart} as ${itemGuid}`,
    );

    return enrichedResponse(response, itemGuid);
  },
};

export default wrapAction(actionWithCartName, {
  key: "servicenow_service_account-add-item-to-cart",
  version: "0.2.0",
  description: "Add a ServiceNow catalog item to the integration user's cart (one cart shared by every session of this integration user, so concurrent sessions can add, remove, or submit each other's items). Run **Search Catalog Items** to find the item `sys_id` and **Get Catalog Item Variables** to learn which variable names to supply. After adding items, use **View Cart**, then **Checkout Cart** or **Submit Cart Order** to submit. Leave `cartName` empty for that flow: those actions only work on the default cart. [See the documentation](https://www.servicenow.com/docs/r/zurich/api-reference/rest-apis/c_ServiceCatalogAPI.html)",
});
