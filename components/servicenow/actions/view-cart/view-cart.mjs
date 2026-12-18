import servicenow from "../../servicenow.app.mjs";
import { collectCartItems } from "../../common/utils.mjs";

export default {
  key: "servicenow-view-cart",
  name: "View Cart",
  description: "Retrieve the current user's ServiceNow cart contents, including the `cart_item` ids needed by **Delete Cart Item**. Use before **Checkout Cart** or **Submit Cart Order** to confirm what will be ordered. [See the documentation](https://www.servicenow.com/docs/r/zurich/api-reference/rest-apis/c_ServiceCatalogAPI.html)",
  version: "0.0.11",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    servicenow,
  },
  async run({ $ }) {
    const response = await this.servicenow.getCart({
      $,
    });

    const cartItems = collectCartItems(response);
    $.export("$summary", `Retrieved cart with ${cartItems.length} item(s)`);

    return response;
  },
};
