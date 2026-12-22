function isJsonContainer(value) {
  return value !== null && typeof value === "object";
}

function isPlainObject(value) {
  return isJsonContainer(value) && !Array.isArray(value);
}

function tryParseJson(text) {
  try {
    return {
      ok: true,
      value: JSON.parse(text),
    };
  } catch (error) {
    return {
      ok: false,
      error: error.message,
    };
  }
}

function extractFencedJson(text) {
  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (!match) {
    return null;
  }
  return match[1].trim();
}

function extractBalancedJson(text) {
  const startObj = text.indexOf("{");
  const startArr = text.indexOf("[");
  if (startObj === -1 && startArr === -1) {
    return null;
  }

  const start = (startArr === -1 || (startObj !== -1 && startObj < startArr))
    ? startObj
    : startArr;

  const stack = [];
  let inString = false;
  let escape = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escape) {
        escape = false;
      } else if (ch === "\\") {
        escape = true;
      } else if (ch === "\"") {
        inString = false;
      }
      continue;
    }
    if (ch === "\"") {
      inString = true;
      continue;
    }
    if (ch === "{" || ch === "[") {
      stack.push(ch === "{"
        ? "}"
        : "]");
      continue;
    }
    if (ch === "}" || ch === "]") {
      if (!stack.length || stack[stack.length - 1] !== ch) {
        return null;
      }
      stack.pop();
      if (!stack.length) {
        return text.slice(start, i + 1);
      }
    }
  }
  return null;
}

function parseJsonContainer(text, {
  allowArray, error,
}) {
  const parsed = tryParseJson(text);
  if (!parsed.ok) {
    return parsed;
  }
  if (allowArray && isJsonContainer(parsed.value)) {
    return {
      ok: true,
      value: parsed.value,
    };
  }
  if (!allowArray && isPlainObject(parsed.value)) {
    return {
      ok: true,
      value: parsed.value,
    };
  }
  return {
    ok: false,
    error,
  };
}

/**
 * Parse LLM output into a JSON object or array.
 *
 * Accepts a plain object/array, a JSON string, a markdown `json` fenced block,
 * or prose that wraps a JSON object/array.
 *
 * @param {*} input
 * @returns {{ ok: boolean, value?: object|Array, error?: string }}
 */
export function parseAiOutput(input) {
  if (isJsonContainer(input)) {
    return {
      ok: true,
      value: input,
    };
  }
  if (typeof input !== "string") {
    return {
      ok: false,
      error: "AI output must be a JSON object, array, or string.",
    };
  }

  const trimmed = input.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: "AI output is empty.",
    };
  }

  const direct = parseJsonContainer(trimmed, {
    allowArray: true,
    error: "AI output JSON must be an object or array.",
  });
  if (direct.ok) {
    return direct;
  }

  const fenced = extractFencedJson(trimmed);
  if (fenced) {
    const fromFence = parseJsonContainer(fenced, {
      allowArray: true,
      error: "Fenced JSON must be an object or array.",
    });
    if (fromFence.ok) {
      return fromFence;
    }
  }

  const balanced = extractBalancedJson(trimmed);
  if (balanced) {
    const fromProse = parseJsonContainer(balanced, {
      allowArray: true,
      error: "Extracted JSON must be an object or array.",
    });
    if (fromProse.ok) {
      return fromProse;
    }
  }

  return {
    ok: false,
    error: `Could not parse AI output as JSON. ${direct.error}`,
  };
}

/**
 * Parse an ingest record into a JSON object.
 *
 * @param {*} input
 * @returns {{ ok: boolean, value?: object, error?: string }}
 */
export function parseRecord(input) {
  if (isPlainObject(input)) {
    return {
      ok: true,
      value: input,
    };
  }
  if (typeof input !== "string") {
    return {
      ok: false,
      error: "Record must be a JSON object or JSON string.",
    };
  }

  const trimmed = input.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: "Record is empty.",
    };
  }

  return parseJsonContainer(trimmed, {
    allowArray: false,
    error: "Record JSON must be an object.",
  });
}

function violationPath(violation = {}) {
  return violation.field || violation.path || "(root)";
}

function violationRule(violation = {}) {
  return violation.rule || violation.code || "unknown_rule";
}

/**
 * @param {Array<object>} violations
 * @returns {string}
 */
export function summarizeViolations(violations) {
  const list = Array.isArray(violations)
    ? violations
    : [];
  if (!list.length) {
    return "No violations.";
  }
  return list.map((violation, index) => {
    const message = violation.message || "failed validation";
    return `${index + 1}. ${violationPath(violation)} [${violationRule(violation)}]: ${message}`;
  }).join("\n");
}

/**
 * Build an LLM-ready prompt listing each failing field/path and rule.
 *
 * @param {Array<object>} violations
 * @returns {string}
 */
export function buildRepairInstructions(violations) {
  const list = Array.isArray(violations)
    ? violations
    : [];
  const lines = [
    "The JSON failed data-contract validation. Repair the payload so every rule passes.",
    "Return only valid JSON (no markdown, no commentary).",
    "Violations:",
  ];
  if (!list.length) {
    lines.push("- (no violation details were returned)");
    return lines.join("\n");
  }
  for (const violation of list) {
    const message = violation.message || "failed validation";
    const expected = violation.expected === undefined
      ? ""
      : ` Expected: ${JSON.stringify(violation.expected)}.`;
    const actual = violation.actual === undefined
      ? ""
      : ` Actual: ${JSON.stringify(violation.actual)}.`;
    lines.push(
      `- Field/path \`${violationPath(violation)}\` broke rule \`${violationRule(violation)}\`: ${message}.${expected}${actual}`,
    );
  }
  return lines.join("\n");
}

function getViolations(body = {}) {
  return Array.isArray(body.violations)
    ? body.violations
    : [];
}

function resolvePassed({
  status, body = {}, violations,
}) {
  if (typeof body.passed === "boolean") {
    return body.passed;
  }
  if (typeof body.valid === "boolean") {
    return body.valid;
  }
  if (status === 422) {
    return false;
  }
  const list = violations ?? getViolations(body);
  if (status === 200 && list.length === 0) {
    return true;
  }
  if (list.length > 0) {
    return false;
  }
  return status === 200 || status === 207;
}

function pickPayload(body, fallback) {
  if (body.payload !== undefined) {
    return body.payload;
  }
  if (body.data !== undefined) {
    return body.data;
  }
  return fallback;
}

/**
 * Normalize an egress validation response.
 *
 * @param {object} args
 * @returns {object}
 */
export function shapeValidateOutputResult({
  status,
  body = {},
  parsed,
  disposition,
  dryRun,
}) {
  const violations = getViolations(body);
  const passed = resolvePassed({
    status,
    body,
    violations,
  });
  return {
    passed,
    contract_id: body.contract_id ?? null,
    contract_version: body.contract_version ?? null,
    violation_count: violations.length,
    violations,
    violations_summary: summarizeViolations(violations),
    repair_instructions: passed
      ? null
      : buildRepairInstructions(violations),
    payload: passed
      ? pickPayload(body, parsed)
      : null,
    ai_output_parsed: parsed,
    disposition,
    dry_run: Boolean(dryRun),
    quarantined: Boolean(body.quarantined),
  };
}

/**
 * Normalize an ingest validation response.
 *
 * @param {object} args
 * @returns {object}
 */
export function shapeValidateRecordResult({
  status,
  body = {},
  parsed,
  dryRun,
}) {
  const violations = getViolations(body);
  const passed = resolvePassed({
    status,
    body,
    violations,
  });
  return {
    passed,
    contract_id: body.contract_id ?? null,
    contract_version: body.contract_version ?? null,
    quarantine_id: body.quarantine_id ?? null,
    violation_count: violations.length,
    violations,
    violations_summary: summarizeViolations(violations),
    payload: passed
      ? pickPayload(body, parsed)
      : null,
    dry_run: Boolean(dryRun),
  };
}
