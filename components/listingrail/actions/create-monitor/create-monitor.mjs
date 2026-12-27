import listingrail from "../../listingrail.app.mjs";
import { buildFilters } from "../../common/utils.mjs";

export default {
  key: "listingrail-create-monitor",
  name: "Create Monitor",
  description: "Create a daily Listingrail data feed monitor that checks one portal and location at 06:20 UTC and posts a JSON diff of new, removed and price-changed listings to a webhook. Each check reads up to the configured limit (1 credit per listing read, or no credits on the Feed plan). Use **List Sources** for valid source keys and **List Monitors** to check remaining slots. [See the documentation](https://listingrail.com/docs/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    listingrail,
    source: {
      propDefinition: [
        listingrail,
        "source",
      ],
    },
    location: {
      propDefinition: [
        listingrail,
        "location",
      ],
    },
    listingType: {
      propDefinition: [
        listingrail,
        "listingType",
      ],
    },
    minPrice: {
      propDefinition: [
        listingrail,
        "minPrice",
      ],
    },
    maxPrice: {
      propDefinition: [
        listingrail,
        "maxPrice",
      ],
    },
    minBeds: {
      propDefinition: [
        listingrail,
        "minBeds",
      ],
    },
    monitorLimit: {
      propDefinition: [
        listingrail,
        "monitorLimit",
      ],
    },
    webhookUrl: {
      type: "string",
      label: "Webhook URL",
      description: "Public HTTP or HTTPS URL that receives the daily JSON diff after each check, e.g. `https://example.com/hooks/listingrail`. Leave blank to keep the monitor stored without a push.",
      optional: true,
    },
    email: {
      type: "string",
      label: "Email",
      description: "Email address stored on the monitor, e.g. `data@example.com`. Optional.",
      optional: true,
    },
  },
  async run({ $ }) {
    const monitor = await this.listingrail.createMonitor({
      $,
      data: {
        source: this.source,
        location: this.location,
        filters: buildFilters({
          type: this.listingType,
          minPrice: this.minPrice,
          maxPrice: this.maxPrice,
          minBeds: this.minBeds,
          limit: this.monitorLimit,
        }),
        webhook_url: this.webhookUrl,
        email: this.email,
      },
    });
    $.export("$summary", `Created monitor #${monitor.id} for ${monitor.source} in ${monitor.location}`);
    return monitor;
  },
};
