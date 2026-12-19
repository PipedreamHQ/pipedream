export function normalizeFilter(value) {
  return String(value || "").trim()
    .toLowerCase();
}

export function normalizeState(value) {
  return String(value || "").trim()
    .toUpperCase();
}

export function matchesProptechFilter(row, query) {
  if (!query) return true;
  return [
    row.source,
    row.country,
    row.city,
  ].some((field) => String(field || "").toLowerCase()
    .includes(query));
}

export function matchesDachFilter(row, query) {
  if (!query) return true;
  return [
    row.feed_type,
    row.portal,
  ].some((field) => String(field || "").toLowerCase()
    .includes(query));
}

export function matchesFreightFilter(row, state, segment) {
  if (state && normalizeState(row.phy_state) !== state) {
    return false;
  }
  const powerUnits = Number(row.power_units || 0);
  if (segment === "insurance") {
    return powerUnits >= 1 || Number(row.is_new_authority || 0) === 1;
  }
  if (segment === "factoring") {
    const operationClass = String(row.operation_class || "").toUpperCase();
    return operationClass.includes("FOR HIRE")
      || operationClass.includes("AUTHORIZED")
      || powerUnits >= 1;
  }
  return true;
}

export function applyClientFilter(rows, filterFn) {
  const safeRows = Array.isArray(rows)
    ? rows
    : [];
  const filtered = safeRows.filter(filterFn);
  return {
    rows: filtered,
    filterFallback: safeRows.length > 0 && filtered.length === 0,
  };
}

export function proptechEventId(row) {
  return row.url || `${row.source}:${row.listed_at}:${row.address}`;
}

export function freightEventId(row) {
  return String(row.dot_number);
}

export function dachEventId(row) {
  if (row.sku_or_ean) {
    return `${row.portal}:${row.sku_or_ean}`;
  }
  return `${row.portal}:${row.title}:${row.captured_at}`;
}

export function timestampOrNow(value) {
  const parsed = value
    ? Date.parse(value)
    : NaN;
  return Number.isNaN(parsed)
    ? Date.now()
    : parsed;
}
