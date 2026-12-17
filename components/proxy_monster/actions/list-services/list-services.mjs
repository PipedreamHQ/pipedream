import app from "../../proxy_monster.app.mjs";
import constants from "../../common/constants.mjs";

export default {
  key: "proxy_monster-list-services",
  name: "List Services",
  description: "List the proxy services of the account, with their product, status, expiry and remaining traffic. Filter by `product`, `status` or `externalRef`. Returns an array of services. [See the documentation](https://github.com/proxy-monster/docs/blob/main/docs/api-reference/services.md)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    app,
    product: {
      propDefinition: [
        app,
        "product",
      ],
      optional: true,
    },
    status: {
      type: "string",
      label: "Status",
      description: "Only services with this status",
      options: constants.SERVICE_STATUSES,
      optional: true,
    },
    externalRef: {
      type: "string",
      label: "External Reference",
      description: "Only services of the order with this external reference",
      optional: true,
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "Maximum number of services to return. Defaults to 100.",
      default: 100,
      min: 1,
      optional: true,
    },
  },
  async run({ $ }) {
    const services = [];
    let cursor;
    do {
      const page = await this.app.listServices({
        $,
        params: {
          limit: 100,
          cursor,
          product: this.product,
          status: this.status,
          external_ref: this.externalRef,
        },
      });
      services.push(...page.data);
      cursor = page.has_more
        ? page.next_cursor
        : null;
    } while (cursor && services.length < this.maxResults);
    const result = services.slice(0, this.maxResults);
    $.export("$summary", `Found ${result.length} service${result.length === 1
      ? ""
      : "s"}`);
    return result;
  },
};
