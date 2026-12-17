export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Drops undefined, null and empty-string values. false and 0 are kept.
export function clean(body) {
  return Object.fromEntries(
    Object.entries(body).filter(([
      , value,
    ]) => value !== undefined && value !== null && value !== ""),
  );
}
