export const buildFilters = ({
  type, minPrice, maxPrice, minBeds, limit,
}) => {
  const filters = {};
  if (type) filters.type = type;
  if (minPrice !== undefined && minPrice !== null) filters.minPrice = minPrice;
  if (maxPrice !== undefined && maxPrice !== null) filters.maxPrice = maxPrice;
  if (minBeds !== undefined && minBeds !== null) filters.minBeds = minBeds;
  if (limit !== undefined && limit !== null) filters.limit = limit;
  return filters;
};

export const summarizeMonitor = (monitor) => {
  const changes = monitor.changes || {};
  return {
    id: monitor.id,
    source: monitor.source,
    location: monitor.location,
    filters: monitor.filters,
    webhook_url: monitor.webhook_url,
    created_at: monitor.created_at,
    last_checked_at: monitor.last_checked_at,
    last_check: monitor.last_checked_at
      ? {
        checked_at: changes.checked_at,
        previous_check: changes.previous_check,
        first_check: changes.first_check,
        listings_seen: changes.listings_seen,
        search_complete: changes.search_complete,
        new_count: changes.new_count,
        removed_count: changes.removed_count,
        price_changed_count: changes.price_changed_count,
      }
      : null,
  };
};

export const formatPrice = (item) => {
  if (item.price === undefined || item.price === null) return "price not listed";
  const currency = item.currency
    ? `${item.currency} `
    : "";
  return `${currency}${item.price}`;
};

export const changeSummary = (changeType, item) => {
  const name = item.title || item.address || item.id || item.url || "listing";
  if (changeType === "price_changed") {
    const oldPrice = formatPrice({
      ...item,
      price: item.old_price,
    });
    const newPrice = formatPrice({
      ...item,
      price: item.new_price,
    });
    return `Price changed: ${name} (${oldPrice} -> ${newPrice})`;
  }
  if (changeType === "removed") return `Removed listing: ${name} (${formatPrice(item)})`;
  return `New listing: ${name} (${formatPrice(item)})`;
};

export const changeTimestamp = (checkedAt) => {
  if (!checkedAt) return Date.now();
  const normalized = /[zZ]|[+-]\d\d:?\d\d$/.test(checkedAt)
    ? checkedAt
    : `${checkedAt}Z`;
  const ts = Date.parse(normalized);
  return Number.isNaN(ts)
    ? Date.now()
    : ts;
};

const hashKey = (value) => {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = ((hash << 5) - hash + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(36);
};

export const changeEventId = (changeType, item, checkedAt) => {
  const key = item.id || item.url || item.address || "listing";
  const suffix = changeType === "price_changed"
    ? `${item.old_price}-${item.new_price}`
    : "";
  const raw = suffix
    ? `${checkedAt}-${changeType}-${key}-${suffix}`
    : `${checkedAt}-${changeType}-${key}`;
  if (raw.length <= 64) return raw;
  return `${checkedAt}-${changeType}-${hashKey(raw)}`.slice(0, 64);
};

export const collectChanges = (changes, limit) => {
  const out = [];
  for (const changeType of [
    "new",
    "price_changed",
    "removed",
  ]) {
    for (const item of changes?.[changeType] || []) {
      out.push({
        changeType,
        item,
      });
      if (limit !== undefined && out.length >= limit) return out;
    }
  }
  return out;
};
