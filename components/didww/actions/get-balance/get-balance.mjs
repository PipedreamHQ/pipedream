import didww from "../../didww.app.mjs";
import { flatten } from "../../common/utils.mjs";

export default {
  key: "didww-get-balance",
  name: "Get Balance",
  description: "Get the prepaid balance, available credit and total balance of your DIDWW account. [See the documentation](https://doc.didww.com/api3/2026-11-19/inventory-resources/balance/index.html)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    didww,
  },
  async run({ $ }) {
    const response = await this.didww.getBalance({
      $,
    });
    const balance = flatten(response.data);
    $.export("$summary", `Total balance: ${balance.total_balance}`);
    return balance;
  },
};
