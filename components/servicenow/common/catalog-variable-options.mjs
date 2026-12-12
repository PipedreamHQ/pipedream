import { ConfigurationError } from "@pipedream/platform";

const FIELD_NAME = /^[A-Za-z0-9_]+$/;
const MAX_VARIABLE_NODES = 1_000;
const MAX_RESPONSE_ITEMS = 1_000;

function variableId(variable) {
  return String(variable?.id ?? variable?.sys_id ?? "").trim().toLowerCase();
}

function matchingVariable(variables, variableSysId) {
  const pending = Array.isArray(variables)
    ? [
      ...variables,
    ]
    : [];
  const matches = [];
  let visited = 0;
  while (pending.length) {
    if (++visited > MAX_VARIABLE_NODES) {
      throw new Error(`ServiceNow catalog item exceeds ${MAX_VARIABLE_NODES} variable nodes.`);
    }
    const variable = pending.pop();
    if (!variable || typeof variable !== "object" || Array.isArray(variable)) continue;
    if (variableId(variable) === variableSysId) matches.push(variable);
    if (Array.isArray(variable.children)) pending.push(...variable.children);
  }
  if (matches.length !== 1) {
    throw new ConfigurationError("Variable Sys ID does not identify exactly one variable on the catalog item.");
  }
  return matches[0];
}

function fieldName(value, label) {
  const name = String(value ?? "").trim();
  if (!FIELD_NAME.test(name)) {
    throw new ConfigurationError(`The catalog variable does not provide a safe ${label}.`);
  }
  return name;
}

/**
 * Resolve the picker table and display field exclusively from the catalog
 * item's own variable metadata. The caller cannot select either value.
 */
export function catalogVariablePicker(variables, variableSysId) {
  const variable = matchingVariable(variables, variableSysId);
  const type = Number(variable.type);
  let table;
  let labelField;
  if (type === 21) {
    table = variable.table;
    labelField = variable.display_field;
  } else if (type === 8 || type === 31) {
    table = variable.reference;
    labelField = variable.display_field;
  } else if (type === 18 || type === 22) {
    table = variable.lookup_table;
    labelField = variable.lookup_label;
  } else {
    throw new ConfigurationError("Variable Sys ID is not a supported reference picker variable.");
  }
  return {
    table: fieldName(table, "reference table"),
    labelField: fieldName(labelField, "display field"),
  };
}

function scalar(value) {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return scalar(value.value);
  }
  return "";
}

/**
 * Reduce the private Service Portal picker response to its public contract.
 */
export function catalogVariableOptionRows(payload, labelField, limit) {
  const items = payload?.items;
  if (!Array.isArray(items)) {
    throw new Error("ServiceNow portal picker response is missing items.");
  }
  if (items.length > MAX_RESPONSE_ITEMS) {
    throw new Error(`ServiceNow portal picker response exceeds ${MAX_RESPONSE_ITEMS} items.`);
  }
  const rows = [];
  const seen = new Set();
  for (const item of items) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const value = scalar(item.sys_id).trim();
    const label = (scalar(item[labelField]) || scalar(item.$$displayValue)).trim();
    if (!value || !label || seen.has(value)) continue;
    seen.add(value);
    rows.push({
      value,
      label,
    });
    if (rows.length >= limit) break;
  }
  return rows;
}
