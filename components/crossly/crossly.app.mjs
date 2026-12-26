import { axios } from "@pipedream/platform";
import {
  API_BASE_URL, CONDITIONS, MAX_429_RETRIES, MAX_LIMIT, MAX_RETRY_AFTER_SECONDS, PLATFORMS,
} from "./common/constants.mjs";
import { sleep } from "./common/utils.mjs";

export default {
  type: "app",
  app: "crossly",
  propDefinitions: {
    listingId: {
      type: "string",
      label: "Listing ID",
      description: "The UUID of a Crossly listing, e.g. `0b7f3c2e-9a41-4d8e-b6f5-2c1d9e8a7b60`."
        + " Use **List Listings** to find it (the `id` field).",
      async options({ page }) {
        const { data = [] } = await this.listListings({
          params: {
            page: page + 1,
            limit: MAX_LIMIT,
          },
        });
        return data.map((l) => ({
          label: `${l.title || l.name || l.id}${l.sku
            ? ` (${l.sku})`
            : ""}`,
          value: l.id,
        }));
      },
    },
    inventoryItemId: {
      type: "string",
      label: "Inventory Item ID",
      description: "The UUID of a Crossly inventory item, e.g. `3f4a7d9c-2b8e-4a1f-9c6d-1e2f3a4b5c6d`."
        + " Use **List Inventory** to find it (the `id` field).",
      async options({ page }) {
        const { data = [] } = await this.listInventory({
          params: {
            page: page + 1,
            limit: MAX_LIMIT,
          },
        });
        return data.map((i) => ({
          label: `${i.defaultTitle || i.id}${i.sku
            ? ` (${i.sku})`
            : ""}`,
          value: i.id,
        }));
      },
    },
    orderId: {
      type: "string",
      label: "Order ID",
      description: "The UUID of a Crossly order, e.g. `0a1b2c3d-4e5f-6789-abcd-ef0123456789`."
        + " Use **List Orders** to find it (the `id` field).",
      async options({ page }) {
        const { data = [] } = await this.listOrders({
          params: {
            page: page + 1,
            limit: MAX_LIMIT,
          },
        });
        return data.map((o) => ({
          label: `${o.platform} ${o.platformOrderId || o.id} - ${o.status}`,
          value: o.id,
        }));
      },
    },
    offerId: {
      type: "string",
      label: "Offer ID",
      description: "The UUID of a buyer offer on a Crossly marketplace listing, e.g. `5d2c1b0a-9e8f-4a7b-8c6d-5e4f3a2b1c0d`."
        + " Use **List Offers** to find it (the `id` field).",
      async options() {
        const { offers = [] } = await this.listOffers({
          params: {
            status: "pending",
            limit: MAX_LIMIT,
          },
        });
        return offers.map((o) => ({
          label: `${(o.amountCents / 100).toFixed(2)} - ${o.status}${o.isBundle
            ? " (bundle)"
            : ""}`,
          value: o.id,
        }));
      },
    },
    platforms: {
      type: "string[]",
      label: "Platforms",
      description: "Marketplace ids, e.g. `[\"poshmark\", \"mercari\", \"ebay\"]`."
        + ` One or more of ${PLATFORMS.map((p) => `\`${p}\``).join(", ")}.`,
      options: PLATFORMS,
    },
    platform: {
      type: "string",
      label: "Platform",
      description: "Filter to one marketplace id, e.g. `poshmark`.",
      options: PLATFORMS,
      optional: true,
    },
    updatedSince: {
      type: "string",
      label: "Updated Since",
      description: "Only rows created or changed at or after this ISO 8601 time, e.g. `2026-01-31T00:00:00Z`.",
      optional: true,
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "Stop after this many records, e.g. `50`. Pages of 100 are fetched until then. Defaults to `100`.",
      optional: true,
      default: 100,
      min: 1,
    },
    sku: {
      type: "string",
      label: "SKU",
      description: "Your own stock code, e.g. `LEV-501-3232`.",
      optional: true,
    },
    title: {
      type: "string",
      label: "Title",
      description: "The item or listing title (1-140 characters), e.g. `Vintage Levi's 501 Selvedge 32x32`.",
      optional: true,
    },
    listingDescription: {
      type: "string",
      label: "Description",
      description: "The listing description shown to buyers, e.g. `1990s Big E redline, hemmed to 32. Honest fades.`",
      optional: true,
    },
    price: {
      type: "string",
      label: "Price",
      description: "Price in dollars, e.g. `84.00`.",
      optional: true,
    },
    images: {
      type: "string[]",
      label: "Image URLs",
      description: "Public HTTPS image URLs in display order; the first is the cover photo, e.g. `[\"https://example.com/front.jpg\"]`.",
      optional: true,
    },
    originalPrice: {
      type: "string",
      label: "Original Price (MSRP)",
      description: "The original retail price in dollars, e.g. `98.00`.",
      optional: true,
    },
    brand: {
      type: "string",
      label: "Brand",
      description: "The brand name, e.g. `Levi's`.",
      optional: true,
    },
    size: {
      type: "string",
      label: "Size",
      description: "The size as printed on the label, e.g. `32x32` or `M`.",
      optional: true,
    },
    condition: {
      type: "string",
      label: "Condition",
      description: `The item condition. One of ${CONDITIONS.map((c) => `\`${c}\``).join(", ")}, e.g. \`good_used\`.`,
      options: CONDITIONS,
      optional: true,
    },
    quantity: {
      type: "integer",
      label: "Quantity",
      description: "How many units you have, e.g. `1`. To change stock on live listings use **Set Stock**.",
      optional: true,
      min: 0,
    },
    tags: {
      type: "string[]",
      label: "Tags",
      description: "Free-form tags, e.g. `[\"denim\", \"vintage\"]`.",
      optional: true,
    },
    notes: {
      type: "string",
      label: "Private Notes",
      description: "Private notes, never shown to buyers, e.g. `Small mark on back pocket`.",
      optional: true,
    },
    additionalInventoryFields: {
      type: "object",
      label: "Additional Fields",
      description: "Any other inventory fields as a JSON object, e.g. `{\"color\": [\"Blue\"], \"labels\": [\"spring\"], \"warehouseLocation\": \"Shelf B3\"}`."
        + " See the [inventory fields](https://crossly.net/docs/api-inventory#resource-shape).",
      optional: true,
    },
  },
  methods: {
    async _makeRequest({
      $ = this, path, headers, ...opts
    }) {
      for (let attempt = 0; ; attempt++) {
        try {
          return await axios($, {
            url: `${API_BASE_URL}${path}`,
            headers: {
              "Authorization": `Bearer ${this.$auth.api_key}`,
              "Accept": "application/json",
              ...headers,
            },
            ...opts,
          });
        } catch (err) {
          const status = err?.response?.status;
          if (status === 429 && attempt < MAX_429_RETRIES) {
            const retryAfter = Number(err.response.headers?.["retry-after"]) || 5;
            // Wait the full Retry-After; if that is longer than a step should block, surface the 429.
            if (retryAfter > MAX_RETRY_AFTER_SECONDS) throw err;
            await sleep(retryAfter * 1000);
            continue;
          }
          throw err;
        }
      }
    },
    async *paginate({
      fn, params = {}, max,
    }) {
      let page = 1;
      let count = 0;
      while (true) {
        const { data = [] } = await fn({
          params: {
            ...params,
            page,
            limit: MAX_LIMIT,
          },
        });
        for (const row of data) {
          yield row;
          if (max && ++count >= max) return;
        }
        if (data.length < MAX_LIMIT) return;
        page++;
      }
    },
    getMe(opts = {}) {
      return this._makeRequest({
        path: "/v1/me",
        ...opts,
      });
    },
    listListings(opts = {}) {
      return this._makeRequest({
        path: "/v1/listings",
        ...opts,
      });
    },
    getListing({
      listingId, ...opts
    }) {
      return this._makeRequest({
        path: `/v1/listings/${encodeURIComponent(listingId)}`,
        ...opts,
      });
    },
    createListing(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/listings",
        ...opts,
      });
    },
    updateListing({
      listingId, ...opts
    }) {
      return this._makeRequest({
        method: "PATCH",
        path: `/v1/listings/${encodeURIComponent(listingId)}`,
        ...opts,
      });
    },
    delistListing({
      listingId, ...opts
    }) {
      return this._makeRequest({
        method: "DELETE",
        path: `/v1/listings/${encodeURIComponent(listingId)}`,
        ...opts,
      });
    },
    listInventory(opts = {}) {
      return this._makeRequest({
        path: "/v1/inventory",
        ...opts,
      });
    },
    getInventoryItem({
      inventoryItemId, ...opts
    }) {
      return this._makeRequest({
        path: `/v1/inventory/${encodeURIComponent(inventoryItemId)}`,
        ...opts,
      });
    },
    createInventoryItem(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/inventory",
        ...opts,
      });
    },
    updateInventoryItem({
      inventoryItemId, ...opts
    }) {
      return this._makeRequest({
        method: "PATCH",
        path: `/v1/inventory/${encodeURIComponent(inventoryItemId)}`,
        ...opts,
      });
    },
    setStock(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/inventory/bulk-quantity",
        ...opts,
      });
    },
    listOrders(opts = {}) {
      return this._makeRequest({
        path: "/v1/orders",
        ...opts,
      });
    },
    getOrder({
      orderId, ...opts
    }) {
      return this._makeRequest({
        path: `/v1/orders/${encodeURIComponent(orderId)}`,
        ...opts,
      });
    },
    updateOrder({
      orderId, ...opts
    }) {
      return this._makeRequest({
        method: "PATCH",
        path: `/v1/orders/${encodeURIComponent(orderId)}`,
        ...opts,
      });
    },
    addTracking({
      orderId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/v1/orders/${encodeURIComponent(orderId)}/tracking`,
        ...opts,
      });
    },
    listSales(opts = {}) {
      return this._makeRequest({
        path: "/v1/sales",
        ...opts,
      });
    },
    listOffers(opts = {}) {
      return this._makeRequest({
        path: "/v1/offers",
        ...opts,
      });
    },
    respondToOffer({
      offerId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/v1/offers/${encodeURIComponent(offerId)}/respond`,
        ...opts,
      });
    },
    createWebhook(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/v1/webhooks",
        ...opts,
      });
    },
    deleteWebhook({
      webhookId, ...opts
    }) {
      return this._makeRequest({
        method: "DELETE",
        path: `/v1/webhooks/${encodeURIComponent(webhookId)}`,
        ...opts,
      });
    },
  },
};
