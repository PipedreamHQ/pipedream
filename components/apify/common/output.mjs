// Max size (bytes) of content returned inline in a step's output. Larger values are
// truncated or left out (Web Fetch) to stay within Pipedream's limits.
export const MAX_OUTPUT_BYTES = 256 * 1024;

// Size of a value as it is serialized (JSON) into the step output. Strings are measured
// with their JSON escaping, so quotes, backslashes and control characters count in full.
export function outputByteSize(value) {
  if (value == null) return 0;
  if (Buffer.isBuffer(value)) return value.length;
  try {
    return Buffer.byteLength(JSON.stringify(value));
  } catch {
    // Unserializable (e.g. circular) -> treat as oversized so we never return it inline.
    return Infinity;
  }
}

// Cuts a string to at most maxBytes of UTF-8 without leaving a split character at the end.
export function truncateToBytes(value, maxBytes) {
  return Buffer.from(value).subarray(0, maxBytes)
    .toString()
    .replace(/�+$/, "");
}

// Cuts a string so that its serialized (JSON-escaped) size is at most maxBytes.
export function truncateToOutputBytes(value, maxBytes) {
  let result = truncateToBytes(value, maxBytes);
  let size = outputByteSize(result);
  while (size > maxBytes && result.length) {
    // Escaping makes the serialized form larger than the raw bytes: shrink proportionally.
    const rawBytes = Buffer.byteLength(result);
    const target = Math.min(rawBytes - 1, Math.floor(rawBytes * maxBytes / size));
    result = truncateToBytes(result, target);
    size = outputByteSize(result);
  }
  return result;
}

// Fits the given formats (keys of `response`) into maxBytes of step output. Formats smaller
// than their fair share are returned whole and their unused budget goes to the larger ones.
// String formats listed in `truncatableFormats` are truncated to their share; any other
// oversized format is left out, as a partial value is unusable, and its budget is shared
// among the formats that are kept. Returns a shallow copy of `response`; when anything was
// cut, it gets `truncated: true` and a `truncatedFormats` list.
export function capFormats(response, formats, truncatableFormats, maxBytes = MAX_OUTPUT_BYTES) {
  const sizes = Object.fromEntries(formats
    .filter((format) => response[format] != null)
    .map((format) => [
      format,
      outputByteSize(response[format]),
    ]));
  const truncatable = (format) => truncatableFormats.includes(format)
    && typeof response[format] === "string";

  // Max-min fair split, smallest format first; repeat without the dropped formats.
  let kept = Object.keys(sizes);
  let caps = {};
  const droppedCaps = {};
  for (;;) {
    caps = {};
    let remaining = maxBytes;
    const bySize = [
      ...kept,
    ].sort((a, b) => sizes[a] - sizes[b]);
    bySize.forEach((format, i) => {
      caps[format] = Math.min(sizes[format], Math.floor(remaining / (bySize.length - i)));
      remaining -= caps[format];
    });
    const dropped = kept
      .filter((format) => sizes[format] > caps[format] && !truncatable(format));
    if (!dropped.length) {
      break;
    }
    dropped.forEach((format) => {
      droppedCaps[format] = caps[format];
    });
    kept = kept.filter((format) => !dropped.includes(format));
  }

  const output = {
    ...response,
  };
  const truncatedFormats = [];
  for (const format of Object.keys(sizes)) {
    const originalBytes = sizes[format];
    const isDropped = format in droppedCaps;
    if (!isDropped && originalBytes <= caps[format]) {
      continue;
    }
    if (isDropped) {
      delete output[format];
    } else {
      output[format] = truncateToOutputBytes(response[format], caps[format]);
    }
    truncatedFormats.push({
      format,
      action: isDropped
        ? "omitted"
        : "truncated",
      originalBytes,
      maxBytes: isDropped
        ? droppedCaps[format]
        : caps[format],
    });
  }

  if (truncatedFormats.length) {
    output.truncated = true;
    output.truncatedFormats = truncatedFormats;
  }
  return output;
}
