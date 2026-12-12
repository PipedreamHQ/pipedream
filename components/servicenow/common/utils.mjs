import { ConfigurationError } from "@pipedream/platform";
import constants from "./constants.mjs";

const SYS_ID_PATTERN = /^[0-9a-f]{32}$/i;

export function assertSysId(value, label, {
  optional = false,
  trim = false,
} = {}) {
  const sysId = trim
    ? String(value ?? "").trim()
    : value;
  if ((!optional || sysId) && !SYS_ID_PATTERN.test(sysId)) {
    throw new ConfigurationError(`${label} must be a 32-character hexadecimal sys_id.`);
  }
  return sysId;
}

export function parseObject(value) {
  if (!value) return undefined;

  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch (e) {
      throw new ConfigurationError(`Invalid JSON: ${value}`);
    }
  }

  return value;
}

function scalar(value) {
  return value && typeof value === "object"
    ? value.value ?? value.display_value ?? value.sys_id
    : value;
}

export function catalogCartItems(payload) {
  const found = [];
  const visit = (node) => {
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    if (!node || typeof node !== "object") {
      return;
    }
    const cartItemId = scalar(node.cart_item_id ?? node.cartItemId);
    if (cartItemId) {
      found.push({
        cartItemId: String(cartItemId),
        catalogItemId: String(scalar(node.catalog_item_id ?? node.item_id ?? node.cat_item) ?? ""),
      });
    }
    Object.values(node).forEach(visit);
  };
  visit(payload);
  return found;
}

export function enrichedResponse(response, cartItemId) {
  const body = response && typeof response === "object" && !Array.isArray(response)
    ? response
    : {
      result: response,
    };
  return cartItemId
    ? {
      ...body,
      cart_item_id: cartItemId,
    }
    : body;
}

export function assertSafeQueryValue(value, label) {
  if (typeof value === "string" && value.includes("^")) {
    throw new ConfigurationError(`\`${label}\` cannot contain the \`^\` character, which is reserved by ServiceNow's encoded-query syntax.`);
  }
}

const SYS_ID = /^[0-9a-f]{32}$/i;

function assertNormalizedSysId(id, message) {
  if (!SYS_ID.test(id)) {
    throw new ConfigurationError(`${message}. Got: \`${id}\`.`);
  }
  return id.toLowerCase();
}

// One ServiceNow `sys_id`, trimmed and lowercased.
export function sysId(value, label) {
  const id = String(value ?? "").trim();
  if (!id) {
    throw new ConfigurationError(`\`${label}\` is required.`);
  }
  return assertNormalizedSysId(id, `\`${label}\` must be a 32-character ServiceNow \`sys_id\``);
}

// 1 to `max` distinct ServiceNow `sys_id`s, trimmed and lowercased, in input order.
export function sysIdList(value, label, max) {
  const ids = [
    ...new Set((Array.isArray(value)
      ? value
      : [
        value,
      ]).map((id) => String(id ?? "").trim()).filter(Boolean)
      .map((id) => assertNormalizedSysId(id, `\`${label}\` must hold 32-character ServiceNow \`sys_id\`s`))),
  ];
  if (!ids.length || ids.length > max) {
    throw new ConfigurationError(`\`${label}\` must list 1-${max} \`sys_id\`s. Got ${ids.length}.`);
  }
  return ids;
}

// Runs `fn` on every item with at most `limit` calls in flight; returns results in input order.
// After one call throws, no further calls start.
export async function mapConcurrently(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  let failed = false;
  const worker = async () => {
    while (!failed && next < items.length) {
      const index = next++;
      try {
        results[index] = await fn(items[index], index);
      } catch (error) {
        failed = true;
        throw error;
      }
    }
  };
  await Promise.all(Array.from({
    length: Math.min(limit, items.length),
  }, worker));
  return results;
}

// For a per-record check: rethrows a broken connection (401) or a non-request error, which fail
// the whole action, and otherwise returns the HTTP status (undefined when there was no response).
export function requestErrorStatus(error) {
  const status = error?.response?.status;
  if (!error?.isAxiosError || status === 401) {
    throw error;
  }
  return status;
}

export function describeRequestError(error) {
  const status = error?.response?.status;
  return status
    ? `HTTP ${status}`
    : error?.code ?? "no response";
}

export function knowledgeArticleUrl(instanceBaseUrl, articleSysId) {
  return `${instanceBaseUrl}${constants.KNOWLEDGE_ARTICLE_VIEW_PATH}?sys_kb_id=${articleSysId}`;
}

function guideItemLabel(index) {
  return `items[${index}]`;
}

function assertPositiveQuantity(quantityRaw, label) {
  if (quantityRaw == null || String(quantityRaw).trim() === "") {
    throw new ConfigurationError(`${label} is missing quantity.`);
  }
  const quantity = String(quantityRaw).trim();
  if (!/^\d+$/.test(quantity) || Number(quantity) <= 0) {
    throw new ConfigurationError(`${label} quantity must be greater than 0.`);
  }
  return quantity;
}

function assertVariableValue(name, value, label) {
  const variableName = String(name ?? "").trim();
  if (!variableName) {
    throw new ConfigurationError(`${label} has a variable with an empty name.`);
  }
  if (value === null || value === undefined || value === "") {
    throw new ConfigurationError(`${label} variable \`${variableName}\` is missing a value. Fill mandatory variables and omit optional blank ones before checkout.`);
  }
  return variableName;
}

function isEmptyValue(value) {
  return value === null || value === undefined || value === "";
}

function collectGuideVariables(entries, variables, label, omitEmpty) {
  for (const entry of entries) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      throw new ConfigurationError(`${label} has a variable entry that is not an object.`);
    }
    if (Array.isArray(entry.children) && entry.children.length) {
      collectGuideVariables(entry.children, variables, label, omitEmpty);
      continue;
    }
    if (omitEmpty && isEmptyValue(entry.value)) {
      continue;
    }
    const variableName = assertVariableValue(
      entry.name,
      "value" in entry
        ? entry.value
        : undefined,
      label,
    );
    variables[variableName] = entry.value;
  }
}

function normalizeGuideVariables(variablesRaw, label, omitEmpty) {
  const variables = {};
  if (variablesRaw == null) {
    return variables;
  }
  if (Array.isArray(variablesRaw)) {
    collectGuideVariables(variablesRaw, variables, label, omitEmpty);
    return variables;
  }
  if (typeof variablesRaw === "object") {
    for (const [
      key,
      value,
    ] of Object.entries(variablesRaw)) {
      if (omitEmpty && isEmptyValue(value)) {
        continue;
      }
      const variableName = assertVariableValue(key, value, label);
      variables[variableName] = value;
    }
    return variables;
  }
  throw new ConfigurationError(`${label} variables must be an object or an array.`);
}

const REFERENCE_VARIABLE_TYPES = new Set([
  8,
  31,
]);
const LOOKUP_VARIABLE_TYPES = new Set([
  18,
  22,
]);
const LIST_COLLECTOR_VARIABLE_TYPE = 21;

export function isScriptValue(value) {
  return typeof value === "string" && /^\s*javascript\s*:/i.test(value);
}

function splitNames(value) {
  return String(value ?? "")
    .split(/[,;]/)
    .map((name) => name.trim())
    .filter(Boolean);
}

function scriptDependencies(script) {
  return [
    ...new Set([
      ...String(script).matchAll(/current\.variables(?:\.(\w+)|\[\s*['"](\w+)['"]\s*\])/g),
    ].map((match) => match[1] ?? match[2])),
  ];
}

function tableOptions(table, qualifier, extra = {}) {
  const options = {
    source: "table",
    table,
    value_field: "sys_id",
    ...extra,
  };
  const raw = String(qualifier ?? "").trim();
  const trimmed = isScriptValue(raw)
    ? raw
    : raw.replace(/(^|\^)EQ$/, "");
  if (!trimmed) {
    return options;
  }
  if (isScriptValue(trimmed)) {
    const dependsOn = scriptDependencies(trimmed);
    return {
      ...options,
      qualifier_unresolved: true,
      qualifier_script: trimmed,
      ...(dependsOn.length && {
        depends_on: dependsOn,
      }),
    };
  }
  return {
    ...options,
    query: trimmed,
  };
}

// The variables endpoint returns ~19 form-rendering fields per variable; a
// large record producer then overflows the agent's tool-output budget.
const DESCRIBED_VARIABLE_FIELDS = [
  "id",
  "name",
  "label",
  "type",
  "friendly_type",
  "mandatory",
  "value",
  "choices",
  "attributes",
  "allowed_extensions",
  "max_file_size",
];

/**
 * Trim one catalog variable (and its children) to the fields an agent needs,
 * and attach an `options` descriptor for choice-based types.
 * @param {object} variable - A variable from the Service Catalog `/variables` response
 * @param {object[]} scriptDefaults - Collects described reference variables whose
 *   default is a `javascript:` script, for the caller to resolve
 * @returns {object} The described variable
 */
function describeVariable(variable, scriptDefaults) {
  const type = Number(variable.type);
  const described = {};
  for (const field of DESCRIBED_VARIABLE_FIELDS) {
    if (variable[field] !== undefined) {
      described[field] = variable[field];
    }
  }
  for (const field of constants.DESCRIBED_TEXT_FIELDS) {
    if (typeof variable[field] === "string" && variable[field].trim()) {
      described[field] = variable[field];
    }
  }

  if (Array.isArray(variable.children)) {
    described.children = variable.children.map((child) =>
      describeVariable(child, scriptDefaults));
  }

  if (REFERENCE_VARIABLE_TYPES.has(type) && variable.reference) {
    described.options = tableOptions(variable.reference, variable.ref_qualifier);
  } else if (type === LIST_COLLECTOR_VARIABLE_TYPE && variable.table) {
    described.options = tableOptions(variable.table, variable.ref_qualifier, {
      label_field: variable.display_field,
      multiple: true,
      ...(variable.ref_qualifier === undefined && {
        qualifier_unavailable: true,
      }),
    });
  } else if (LOOKUP_VARIABLE_TYPES.has(type)) {
    const dependsOn = splitNames(variable.ref_qual_elements);
    described.options = {
      source: "choices",
      evaluated_by_servicenow: true,
      table: variable.lookup_table,
      value_field: variable.lookup_value,
      label_field: variable.lookup_label,
      ...(dependsOn.length && {
        depends_on: dependsOn,
      }),
    };
  } else if (Array.isArray(variable.choices)) {
    described.options = {
      source: "choices",
    };
  }

  if (isScriptValue(variable.value)) {
    described.default_script = variable.value;
    if (REFERENCE_VARIABLE_TYPES.has(type) && variable.reference) {
      described.value = "";
      scriptDefaults.push(described);
    } else if (variable.displayvalue !== undefined && variable.displayvalue !== "") {
      described.value = variable.displayvalue;
    } else {
      described.value = "";
      described.default_unresolved = true;
    }
  }

  return described;
}

/**
 * Annotate Service Catalog variables with where their valid values come from.
 * `options.source` is `choices` when every valid value is already inline
 * (lookup choices are evaluated by ServiceNow as the calling user), or `table`
 * when values must be looked up with **Get Table Records**. Script qualifiers
 * cannot be evaluated outside the catalog form, and ServiceNow silently ignores
 * them in a Table API query, so they are flagged with `qualifier_unresolved`
 * rather than returned as `query`. Only the fields an agent needs to fill the
 * form are kept (`id`, `name`, `label`, `type`, `mandatory`, `value`,
 * `choices`, `children`, `options`, a non-empty `help_text` and the default
 * flags); form-rendering metadata such as list collector `columns` is dropped.
 * Reference variables whose default is a `javascript:` script are returned in
 * `scriptDefaults`, with the referenced table in `options.table`, for the
 * caller to resolve.
 */
export function describeCatalogVariables(variables) {
  const scriptDefaults = [];
  const described = (Array.isArray(variables)
    ? variables
    : []).map((variable) => describeVariable(variable, scriptDefaults));
  return {
    variables: described,
    scriptDefaults,
  };
}

/**
 * Map Submit Order Guide rows onto Checkout Order Guide's request body.
 * Submit returns `quantity` and `variables` as `{name, value}` arrays
 * (containers nest further fields under `children`); checkout expects
 * `sysparm_quantity` and a flat variables object.
 * Throws on an empty `sys_id`, a quantity that is not greater than 0, or a
 * named variable with a missing or empty value. With `omitEmptyVariables`
 * (Skip Mandatory Validation), empty variables are left out instead, so a
 * mandatory variable hidden by a UI policy can stay unanswered.
 */
export function normalizeGuideCheckoutItems(items, { omitEmptyVariables = false } = {}) {
  if (!Array.isArray(items) || !items.length) {
    throw new ConfigurationError("Items must be a non-empty JSON array from Submit Order Guide, not a JSON object.");
  }

  return items.map((raw, index) => {
    const label = guideItemLabel(index);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      throw new ConfigurationError(`${label} must be an object with sys_id, quantity, and variables.`);
    }

    const sysId = String(raw.sys_id ?? raw.item_sys_id ?? "").trim();
    if (!sysId) {
      throw new ConfigurationError(`${label} is missing sys_id.`);
    }

    const normalized = {
      sys_id: sysId,
      sysparm_quantity: assertPositiveQuantity(raw.sysparm_quantity ?? raw.quantity, label),
      variables: normalizeGuideVariables(raw.variables, label, omitEmptyVariables),
    };
    const cartItemId = String(raw.cart_item_id ?? raw.cartItemId ?? "").trim();
    if (cartItemId) {
      normalized.cart_item_id = cartItemId;
    }
    const itemGuid = String(raw.sysparm_item_guid ?? raw.item_guid ?? "").trim();
    if (itemGuid) {
      normalized.sysparm_item_guid = itemGuid;
    }
    return normalized;
  });
}
