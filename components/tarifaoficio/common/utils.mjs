import { createHash } from "crypto";

export const formatUsd = (value) => `$${value}`;

export const summarizePriceEstimate = (response) => {
  const tradeName = response?.trade?.name_en || "trade";
  const stateName = response?.state?.name_en || "state";
  const pricing = response?.pricing || {};
  return `Estimated ${tradeName} in ${stateName}: ${formatUsd(pricing.recommended_low_usd)} to ${formatUsd(pricing.recommended_high_usd)} (mid ${formatUsd(pricing.recommended_mid_usd)})`;
};

export const summarizeStateComparison = (response) => {
  const tradeName = response?.trade?.name_en || "trade";
  const rows = response?.states || [];
  const preview = rows
    .slice(0, 5)
    .map((row) => `${row.abbr} ${formatUsd(row.recommended_mid_usd)}`)
    .join(", ");
  const extraCount = Math.max(0, rows.length - 5);
  const extra = extraCount
    ? ` and ${extraCount} more`
    : "";
  return `Compared ${tradeName} across ${rows.length} states: ${preview}${extra}`;
};

export const summarizeQuoteDraft = (response) => {
  const tradeName = response?.trade?.name_en || "trade";
  const stateName = response?.state?.name_en || "state";
  const range = response?.recommended_range_usd || [];
  const language = response?.language || "bilingual";
  return `Drafted ${language} quote for ${tradeName} in ${stateName}: ${formatUsd(response?.recommended_mid_usd)} USD (range ${formatUsd(range[0])} to ${formatUsd(range[1])})`;
};

export const buildRateTableEvent = (tradesResponse, statesResponse) => {
  const trades = tradesResponse?.trades || [];
  const states = statesResponse?.states || [];
  return {
    source: tradesResponse?.source || "TarifaOficio USA",
    data_updated: tradesResponse?.data_updated,
    methodology: tradesResponse?.methodology,
    trade_count: trades.length,
    state_count: states.length,
    trades: trades.map((trade) => ({
      slug: trade.slug,
      name_en: trade.name_en,
      name_es: trade.name_es,
      base_hourly_usd: trade.base_hourly_usd,
      min_visit_usd: trade.min_visit_usd,
      default_quantity: trade.default_quantity,
    })),
    states: states.map((state) => ({
      slug: state.slug,
      abbr: state.abbr,
      name_en: state.name_en,
      labor_multiplier: state.labor_multiplier,
      min_wage_2026_usd: state.min_wage_2026_usd,
      sales_tax_pct: state.sales_tax_pct,
    })),
  };
};

export const fingerprintRateTable = (event) => createHash("sha256")
  .update(JSON.stringify(event))
  .digest("hex");

export const buildRateTableEventId = (fingerprint) => `tarifaoficio-${fingerprint.slice(0, 32)}`;

export const summarizeRateTableEvent = (event) => `TarifaOficio USA rate table updated: ${event.trade_count} trades and ${event.state_count} states (data updated ${event.data_updated})`;

export const parseDataUpdatedTimestamp = (dataUpdated) => {
  const parsed = Date.parse(dataUpdated);
  return Number.isNaN(parsed)
    ? Date.now()
    : parsed;
};
