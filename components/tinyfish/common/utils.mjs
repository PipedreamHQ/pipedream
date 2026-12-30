/**
 * Normalize a list of domains to bare host names, e.g.
 * `["https://www.Example.com:443/docs?x=1"]` -> `["example.com"]`.
 */
const toHostname = (value) => {
  const raw = value.trim().toLowerCase();
  if (!raw) return "";
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//.test(raw)
    ? raw
    : `https://${raw}`;
  try {
    return new URL(withScheme).hostname.replace(/^www\./, "");
  } catch {
    return raw
      .replace(/^[a-z]+:\/\//, "")
      .split(/[/?#]/)[0]
      .split(":")[0]
      .replace(/^www\./, "");
  }
};

export const toDomainList = (domains) => {
  if (!domains) return undefined;
  const hosts = domains
    .flatMap((d) => String(d).split(/[\s,]+/))
    .map(toHostname)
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
