const MAX_PAGE_NODES = 10_000;
const MAX_FIELDS = 1_000;
const MAX_POLICIES = 500;
const MAX_ACTIONS = 1_000;
const MAX_STRING_LENGTH = 8_192;
const MAX_VARIABLE_NODES = 1_000;
const MAX_CHOICES = 1_000;
const STATIC_CHOICE_TYPES = new Set([
  3,
  5,
]);

const HIDDEN_POLICY_ID = "portal_starting_visibility";
const SYS_ID = /^[0-9a-f]{32}$/;

function stringValue(value, label) {
  if (value == null) return "";
  if (typeof value === "boolean") return String(value);
  if (typeof value !== "string" && typeof value !== "number") {
    throw new Error(`ServiceNow portal ${label} is not a scalar value.`);
  }
  const result = String(value);
  if (result.length > MAX_STRING_LENGTH) {
    throw new Error(`ServiceNow portal ${label} exceeds ${MAX_STRING_LENGTH} characters.`);
  }
  return result;
}

function booleanFlag(value, label) {
  if (value == null || value === "" || value === false || value === "false") return false;
  if (value === true || value === "true") return true;
  throw new Error(`ServiceNow portal ${label} is not a boolean value.`);
}

function declaredChoiceValues(variables) {
  if (!Array.isArray(variables)) {
    throw new Error("ServiceNow catalog variables are missing.");
  }
  const pending = [
    ...variables,
  ];
  const choicesByName = new Map();
  let visited = 0;
  while (pending.length) {
    if (++visited > MAX_VARIABLE_NODES) {
      throw new Error(`ServiceNow catalog item exceeds ${MAX_VARIABLE_NODES} variable nodes.`);
    }
    const variable = pending.pop();
    if (!variable || typeof variable !== "object" || Array.isArray(variable)) continue;
    if (Array.isArray(variable.children)) pending.push(...variable.children);
    const name = stringValue(variable.name, "variable name").trim();
    if (!name) continue;
    if (choicesByName.has(name)) {
      // Duplicate names are ambiguous, so neither variable can authorize a value.
      choicesByName.set(name, null);
      continue;
    }
    choicesByName.set(name, null);
    if (!STATIC_CHOICE_TYPES.has(Number(variable.type)) || !Array.isArray(variable.choices)) continue;
    if (variable.choices.length > MAX_CHOICES) {
      throw new Error(`ServiceNow catalog variable exceeds ${MAX_CHOICES} choices.`);
    }
    choicesByName.set(name, new Set(variable.choices.map((choice) => {
      if (!choice || typeof choice !== "object" || Array.isArray(choice)) {
        throw new Error("ServiceNow catalog variable has a malformed choice.");
      }
      return stringValue(choice.value, "choice value");
    })));
  }
  return choicesByName;
}

function matchingItems(page, catalogItemSysId) {
  const matches = [];
  const pending = [
    page,
  ];
  let visited = 0;
  while (pending.length) {
    if (++visited > MAX_PAGE_NODES) {
      throw new Error(`ServiceNow portal response exceeds ${MAX_PAGE_NODES} nodes.`);
    }
    const node = pending.pop();
    if (Array.isArray(node)) {
      if (visited + pending.length + node.length > MAX_PAGE_NODES) {
        throw new Error(`ServiceNow portal response exceeds ${MAX_PAGE_NODES} nodes.`);
      }
      for (const value of node) pending.push(value);
      continue;
    }
    if (!node || typeof node !== "object") continue;
    const item = node.sc_cat_item;
    if (item && typeof item === "object" && item.sys_id === catalogItemSysId) {
      matches.push(item);
    }
    const values = Object.values(node);
    if (visited + pending.length + values.length > MAX_PAGE_NODES) {
      throw new Error(`ServiceNow portal response exceeds ${MAX_PAGE_NODES} nodes.`);
    }
    for (const value of values) pending.push(value);
  }
  if (matches.length !== 1) {
    throw new Error(`ServiceNow portal response contained ${matches.length} matching catalog forms; expected 1.`);
  }
  return matches[0];
}

function policyConditions(policy) {
  if (!Array.isArray(policy.conditions)) {
    throw new Error("ServiceNow portal policy conditions are missing.");
  }
  const tokens = policy.conditions.map((condition, index) => {
    if (!condition || typeof condition !== "object") {
      throw new Error(`ServiceNow portal policy condition ${index} is malformed.`);
    }
    const variable = stringValue(condition.catalog_variable, "condition variable").trim();
    const operator = stringValue(condition.catalog_operator, "condition operator").trim();
    if (!variable || !operator) {
      throw new Error(`ServiceNow portal policy condition ${index} is incomplete.`);
    }
    const newQuery = booleanFlag(condition.newquery, "condition newquery flag");
    const or = booleanFlag(condition.or, "condition or flag");
    const joiner = index === 0
      ? ""
      : newQuery
        ? "^NQ"
        : or
          ? "^OR"
          : "^";
    return `${joiner}IO:${variable}${operator}${stringValue(condition.value, "condition value")}`;
  });
  return tokens.length
    ? `${tokens.join("")}^EQ`
    : "";
}

function parentPolicy(policy, conditions) {
  const sysId = stringValue(policy.sys_id, "policy sys_id");
  if (!SYS_ID.test(sysId)) {
    throw new Error("ServiceNow portal policy has an invalid sys_id.");
  }
  return {
    sys_id: sysId,
    catalog_conditions: conditions,
    order: stringValue(policy.order ?? 100, "policy order"),
    on_load: stringValue(policy.onload ?? true, "policy on-load"),
    reverse_if_false: stringValue(policy.reverse ?? false, "policy reverse"),
  };
}

function hiddenFieldRows(fields, choicesByName) {
  const entries = Object.entries(fields);
  if (entries.length > MAX_FIELDS) {
    throw new Error(`ServiceNow portal form exceeds ${MAX_FIELDS} fields.`);
  }
  return entries.flatMap(([
    name,
    field,
  ]) => {
    if (!field || typeof field !== "object" || !field._cat_variable || field.visible !== false) {
      return [];
    }
    const variableName = stringValue(name, "field name");
    const row = {
      catalog_variable: variableName,
      visible: "false",
      catalog_ui_policy: {
        sys_id: HIDDEN_POLICY_ID,
        catalog_conditions: "",
        order: "-1",
        on_load: "true",
        reverse_if_false: "false",
      },
    };
    const allowedValues = choicesByName.get(variableName);
    if (allowedValues) {
      const portalValue = stringValue(field.value, "field value");
      if (portalValue && allowedValues.has(portalValue)) {
        row.portal_value = portalValue;
      }
    }
    return [
      row,
    ];
  });
}

/**
 * Reduce ServiceNow's Service Portal page to the existing Get Catalog UI
 * Policies output contract. No scripts, HTML, URLs, widget data, descriptions,
 * or other portal metadata leave this function.
 */
export function portalUiPolicyRows(page, catalogItemSysId, variables) {
  const item = matchingItems(page, catalogItemSysId);
  if (
    !Array.isArray(item.policy)
    || !item._fields
    || typeof item._fields !== "object"
    || Array.isArray(item._fields)
  ) {
    throw new Error("ServiceNow portal form is missing policies or starting field state.");
  }
  if (item.policy.length > MAX_POLICIES) {
    throw new Error(`ServiceNow portal form exceeds ${MAX_POLICIES} policies.`);
  }

  const rows = hiddenFieldRows(item._fields, declaredChoiceValues(variables));
  let actionCount = 0;
  for (const policy of item.policy) {
    if (!policy || typeof policy !== "object") {
      throw new Error("ServiceNow portal policy is malformed.");
    }
    const conditions = policyConditions(policy);
    const parent = parentPolicy(policy, conditions);
    if (!parent.sys_id || !Array.isArray(policy.actions)) {
      throw new Error("ServiceNow portal policy is missing its sys_id or actions.");
    }
    actionCount += policy.actions.length;
    if (actionCount > MAX_ACTIONS) {
      throw new Error(`ServiceNow portal form exceeds ${MAX_ACTIONS} policy actions.`);
    }
    for (const action of policy.actions) {
      if (!action || typeof action !== "object") {
        throw new Error("ServiceNow portal policy action is malformed.");
      }
      const name = stringValue(action.name, "action variable").trim().replace(/^variables\./, "");
      if (!name) {
        throw new Error("ServiceNow portal policy action is missing its variable.");
      }
      rows.push({
        catalog_variable: name,
        visible: stringValue(action.visible, "action visibility"),
        mandatory: stringValue(action.mandatory, "action mandatory state"),
        disabled: stringValue(action.disabled, "action disabled state"),
        value_action: stringValue(action.valueAction ?? action.value_action, "action value"),
        catalog_ui_policy: parent,
      });
    }
  }
  return rows;
}

