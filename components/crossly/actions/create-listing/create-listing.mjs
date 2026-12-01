import { ConfigurationError } from "@pipedream/platform";
import crossly from "../../crossly.app.mjs";
import {
  compact, parseObject, toNumber,
} from "../../common/utils.mjs";

export default {
  key: "crossly-create-listing",
  name: "Create Listing (Crosspost)",
  description: "Create a listing and crosspost it to the chosen marketplaces; Crossly queues one job per marketplace."
    + " Pass an inventory item from **List Inventory** or **Create Inventory Item** so the listing inherits its fields and a sale delists it everywhere."
    + " Use **Get Listing** afterwards to see each marketplace's status."
    + " [See the documentation](https://crossly.net/docs/api-listings#create-crosspost)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    crossly,
    platforms: {
      propDefinition: [
        crossly,
        "platforms",
      ],
      description: "Marketplaces to crosspost to (1-15), e.g. `[\"poshmark\", \"mercari\", \"ebay\"]`.",
    },
    inventoryItemId: {
      propDefinition: [
        crossly,
        "inventoryItemId",
      ],
      description: "Recommended: the inventory item this listing sells, e.g. `3f4a7d9c-2b8e-4a1f-9c6d-1e2f3a4b5c6d`."
        + " The listing inherits its fields. Use **List Inventory** to find it (the `id` field).",
      optional: true,
    },
    title: {
      propDefinition: [
        crossly,
        "title",
      ],
    },
    description: {
      propDefinition: [
        crossly,
        "listingDescription",
      ],
    },
    price: {
      propDefinition: [
        crossly,
        "price",
      ],
    },
    images: {
      propDefinition: [
        crossly,
        "images",
      ],
    },
    additionalData: {
      type: "object",
      label: "Additional Listing Fields",
      description: "Any other listing fields as a JSON object, merged over the fields above,"
        + " e.g. `{\"condition\": \"good_used\", \"brand\": \"Levi's\", \"size\": \"32x32\", \"weightLb\": 1}`.",
      optional: true,
    },
    createInventoryItem: {
      type: "boolean",
      label: "Create Inventory Item",
      description: "With no inventory item given, also create one from these fields, e.g. `true`.",
      optional: true,
    },
    clientReferenceId: {
      type: "string",
      label: "Client Reference ID",
      description: "Your own id (up to 100 characters), e.g. `sheet-row-42`. Sending the same reference again returns the existing listing instead of a duplicate.",
      optional: true,
    },
  },
  async run({ $ }) {
    if (!this.platforms?.length) throw new ConfigurationError("Choose at least one platform.");
    const data = {
      ...compact({
        title: this.title,
        description: this.description,
        price: toNumber(this.price, "Price"),
        images: this.images,
      }),
      ...parseObject(this.additionalData),
    };
    const res = await this.crossly.createListing({
      $,
      data: compact({
        platforms: this.platforms,
        inventoryItemId: this.inventoryItemId,
        data,
        createInventoryItem: this.createInventoryItem,
        clientReferenceId: this.clientReferenceId,
      }),
    });
    if (res.existing) {
      $.export("$summary", `Reused existing listing ${res.listing?.id} for client reference ${res.clientReferenceId ?? this.clientReferenceId} (no new listing created)`);
      return res;
    }
    $.export("$summary", `Created listing ${res.listing?.id} with ${res.jobs?.length ?? 0} crosspost job(s)${res.skipped?.length
      ? `, ${res.skipped.length} skipped`
      : ""}`);
    return res;
  },
};
