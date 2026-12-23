export function formatPrice(currency, value) {
  if (value === undefined || value === null || value === "") {
    return "price not listed";
  }
  const code = currency
    ? `${currency} `
    : "";
  return `${code}${value}`;
}

export function observationMatchesChange(observation) {
  return Boolean(Number(observation.is_price_change))
    || Boolean(Number(observation.is_stock_change));
}

export function summarizeObservation(observation) {
  const name = observation.matched_sku
    || observation.matched_variant_title
    || `item ${observation.item_id}`;
  if (Number(observation.is_price_change)) {
    return `Price change on ${name}: ${formatPrice(
      observation.currency,
      observation.prev_price,
    )} -> ${formatPrice(
      observation.currency,
      observation.advertised_price,
    )} (${observation.stock_state || "unknown"})`;
  }
  if (Number(observation.is_stock_change)) {
    return `Stock change on ${name}: ${observation.prev_stock_state || "unknown"} -> ${observation.stock_state || "unknown"}`;
  }
  return `New observation for ${name}`;
}

export function summarizeMapException(exception) {
  const name = exception.item_sku
    || exception.matched_sku
    || `item ${exception.item_id}`;
  return `MAP exception on ${name}: ${formatPrice(
    exception.currency,
    exception.advertised_price,
  )} below floor ${formatPrice(
    exception.currency,
    exception.map_floor,
  )}`;
}

export function rowTimestamp(row) {
  const raw = row.verified_at || row.observed_at;
  if (!raw) {
    return Date.now();
  }
  const normalized = /[zZ]|[+-]\d\d:?\d\d$/.test(raw)
    ? raw
    : `${raw}Z`;
  const parsed = Date.parse(normalized);
  return Number.isNaN(parsed)
    ? Date.now()
    : parsed;
}

export function selectUnseenRows(rows, lastSeenId, {
  filterFn = () => true,
  maxEvents,
} = {}) {
  const ascending = Array.from(rows || []).sort(
    (left, right) => Number(left.id) - Number(right.id),
  );
  const firstRun = lastSeenId === undefined || lastSeenId === null || lastSeenId === "";
  const unseen = firstRun
    ? ascending
    : ascending.filter((row) => Number(row.id) > Number(lastSeenId));
  const matching = unseen.filter(filterFn);
  if (firstRun && maxEvents) {
    return matching.slice(-maxEvents);
  }
  return matching;
}

export function maxRowId(rows, current) {
  return (rows || []).reduce(
    (max, row) => Math.max(max, Number(row.id) || 0),
    Number(current) || 0,
  );
}
