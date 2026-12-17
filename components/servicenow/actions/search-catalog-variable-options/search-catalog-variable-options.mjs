import { ConfigurationError } from "@pipedream/platform";
import servicenow from "../../servicenow.app.mjs";
import {
  catalogVariableOptionRows,
  catalogVariablePicker,
} from "../../common/catalog-variable-options.mjs";
import {
  assertSafeQueryValue,
  sysId,
} from "../../common/utils.mjs";

const MAX_TERM_LENGTH = 200;

export default {
  key: "servicenow-search-catalog-variable-options",
  name: "Search Catalog Variable Options",
  description: "Search the options that ServiceNow's Service Portal offers the connected user for one reference picker on a catalog item. The action verifies that the variable belongs to the item and derives its table and display field from ServiceNow; callers cannot supply a table, field, encoded query, or URL. Returns only each option's `value` and `label`.",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
  props: {
    servicenow,
    catalogItemSysId: {
      propDefinition: [
        servicenow,
        "catalogItemSysId",
      ],
    },
    variableSysId: {
      propDefinition: [
        servicenow,
        "variableSysId",
      ],
    },
    term: {
      type: "string",
      label: "Search Term",
      description: "Text to match in the variable's display field. Example: `database access`.",
      optional: true,
      default: "",
    },
    limit: {
      propDefinition: [
        servicenow,
        "limit",
      ],
      default: 20,
    },
  },
  async run({ $ }) {
    const catalogItemSysId = sysId(this.catalogItemSysId, "Catalog Item Sys ID");
    const variableSysId = sysId(this.variableSysId, "Variable Sys ID");
    const term = String(this.term ?? "").trim();
    assertSafeQueryValue(term, "Search Term");
    if (term.length > MAX_TERM_LENGTH) {
      throw new ConfigurationError(`Search Term cannot exceed ${MAX_TERM_LENGTH} characters.`);
    }

    const response = await this.servicenow.getCatalogItemVariables({
      $,
      catalogItemSysId,
    });
    const variables = Array.isArray(response)
      ? response
      : response?.variables;
    const {
      table, labelField,
    } = catalogVariablePicker(variables, variableSysId);

    const payload = await this.servicenow.searchCatalogVariableOptions({
      $,
      catalogItemSysId,
      variableSysId,
      table,
      labelField,
      term,
      limit: this.limit,
    });
    const rows = catalogVariableOptionRows(payload, labelField, this.limit);
    $.export("$summary", `Found ${rows.length} option(s) for catalog variable ${variableSysId}.`);
    return rows;
  },
};
