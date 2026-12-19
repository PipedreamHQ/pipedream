export function normalizeState(value) {
  const state = String(value || "").trim()
    .toUpperCase();
  if (!state || state === "ALL") {
    return "all";
  }
  return state;
}

export function normalizeLower(value, fallback = "all") {
  const normalized = String(value || "").trim()
    .toLowerCase();
  return normalized || fallback;
}

export function normalizeCargo(value) {
  const cargo = String(value || "").trim();
  if (!cargo || cargo.toLowerCase() === "all") {
    return "all";
  }
  return cargo;
}

export function cleanDotNumber(value) {
  return String(value || "").replace(/\D/g, "");
}

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  const input = String(text || "");

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === "\"") {
        if (input[i + 1] === "\"") {
          field += "\"";
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === "\"") {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => cell !== ""));
}

export function parseCarrierCsv(text, state = "all") {
  const lines = String(text || "")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim() && !line.trimStart()
      .startsWith("#"));
  if (lines.length < 2) {
    return [];
  }
  const rows = parseCsv(lines.join("\n"));
  if (rows.length < 2) {
    return [];
  }
  const headers = rows[0].map((header) => header.trim());
  const numericFields = new Set([
    "power_units",
    "truck_units",
    "total_drivers",
  ]);
  const requestedState = normalizeState(state);
  const carriers = rows.slice(1)
    .map((cells) => {
      const carrier = {};
      headers.forEach((header, index) => {
        const raw = String(cells[index] ?? "").trim();
        if (numericFields.has(header)) {
          carrier[header] = Number.parseInt(raw || "0", 10) || 0;
        } else if (header === "cargo_types") {
          carrier[header] = raw
            ? raw.split(";")
              .map((part) => part.trim())
              .filter(Boolean)
            : [];
        } else {
          carrier[header] = raw;
        }
      });
      return carrier;
    })
    .filter((carrier) => requestedState === "all"
      || normalizeState(carrier.phy_state) === requestedState);
  return carriers;
}

export function isHazmatCarrier(row) {
  if (String(row?.hm_ind || "").trim()
    .toUpperCase() === "Y") {
    return true;
  }
  const cargo = Array.isArray(row?.cargo_types)
    ? row.cargo_types
    : String(row?.cargo_types || "").split(";");
  return cargo.some((item) => String(item || "").trim()
    .toLowerCase()
    .includes("hazmat"));
}

export function carrierEventId(row) {
  if (row?.dot_number) {
    return String(row.dot_number);
  }
  const fallback = `${row?.legal_name || "carrier"}-${row?.phy_state || ""}-${row?.add_date || ""}`;
  return fallback.slice(0, 64);
}

export function timestampOrNow(value) {
  const parsed = value
    ? Date.parse(value)
    : NaN;
  return Number.isNaN(parsed)
    ? Date.now()
    : parsed;
}
