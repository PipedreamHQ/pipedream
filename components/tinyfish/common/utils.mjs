/**
 * Normalize a list of domains to bare host names, e.g.
 * `["https://www.Example.com/docs"]` -> `["example.com"]`.
 */
export const toDomainList = (domains) => {
  if (!domains) return undefined;
  const hosts = domains
    .flatMap((d) => String(d).split(/[\s,]+/))
    .map((d) => d
      .trim()
      .toLowerCase()
      .replace(/^[a-z]+:\/\//, "")
      .split("/")[0]
      .replace(/^www\./, ""))
    .filter(Boolean);
  return hosts.length
    ? [
      ...new Set(hosts),
    ].join(",")
    : undefined;
};

/**
 * Parse a JSON object prop that may arrive as a string. Returns undefined when empty.
 */
export const parseJsonObject = (value) => {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "string") {
    return JSON.parse(value);
  }
  return value;
};
