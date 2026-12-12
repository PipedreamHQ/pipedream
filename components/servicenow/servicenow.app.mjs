import { axios } from "@pipedream/platform";
import constants from "./common/constants.mjs";

const {
  SERVICE_CATALOG_BASE_PATH,
  KNOWLEDGE_BASE_PATH,
  SYS_USER_TABLE,
  SC_REQUEST_TABLE,
  SC_REQ_ITEM_TABLE,
  CMDB_CI_TABLE,
  QUESTION_CHOICE_TABLE,
  INCIDENT_TABLE,
  CATALOG_UI_POLICY_TABLE,
  CATALOG_UI_POLICY_ACTION_TABLE,
  IO_SET_ITEM_TABLE,
  KNOWLEDGE_BASE_TABLE,
  MAX_LIMIT,
  REQUESTED_ITEM_FIELDS,
} = constants;

export default {
  type: "app",
  app: "servicenow",
  propDefinitions: {
    table: {
      type: "string",
      label: "Table",
      description: "Search for a table or provide a table name (not label)",
      useQuery: true,
      async options({ query }) {
        if (!(query?.length > 1)) {
          console.log("Please input a search term");
          return [];
        }
        const data = await this.getTableRecords({
          table: "sys_db_object",
          params: {
            sysparm_query: `nameLIKE${query}^ORlabelLIKE${query}`,
            sysparm_fields: "name,label",
          },
        });
        return data.map(({
          label, name,
        }) => ({
          label,
          value: name,
        }));
      },
    },
    recordId: {
      type: "string",
      label: "Record ID",
      description: "The ID (`sys_id` field) of the record",
      async options({
        table, page,
      }) {
        if (!table) {
          return [];
        }
        const response = await this.getTableRecords({
          table,
          params: {
            sysparm_limit: 100,
            sysparm_offset: page * 100,
          },
        });
        return response.map(({
          sys_id: value, label,
        }) => ({
          label: label || value,
          value,
        }));
      },
    },
    responseDataFormat: {
      label: "Response Data Format",
      type: "string",
      description: "The format to return response fields in",
      optional: true,
      options: [
        {
          value: "true",
          label: "Returns the display values for all fields",
        },
        {
          value: "false",
          label: "Returns the actual values from the database",
        },
        {
          value: "all",
          label: "Returns both actual and display values",
        },
      ],
    },
    excludeReferenceLinks: {
      type: "boolean",
      label: "Exclude Reference Links",
      description: "If true, the response excludes Table API links for reference fields",
      optional: true,
    },
    responseFields: {
      type: "string[]",
      label: "Response Fields",
      description: "The fields to return in the response. By default, all fields are returned",
      optional: true,
    },
    inputDisplayValue: {
      label: "Input Display Value",
      type: "boolean",
      description: "If true, the input values are treated as display values (and are manipulated so they can be stored properly in the database)",
      optional: true,
    },
    responseView: {
      label: "Response View",
      type: "string",
      description: "Render the response according to the specified UI view (overridden by `Response Fields`)",
      optional: true,
      options: [
        "desktop",
        "mobile",
        "both",
      ],
    },
    queryNoDomain: {
      type: "boolean",
      label: "Query Across Domains",
      description: "If true, allows access to data across domains (if authorized)",
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: `Maximum number of results to return (1-${MAX_LIMIT}).`,
      min: 1,
      max: MAX_LIMIT,
      optional: true,
    },
    fields: {
      type: "string[]",
      label: "Fields",
      description: "Additional `kb_knowledge` fields to return under `fields`. Example: `short_description`, `sys_class_name`.",
      optional: true,
    },
    catalogItemSysId: {
      type: "string",
      label: "Catalog Item Sys ID",
      description: "The `sys_id` of the catalog item. Run **Search Catalog Items** first to find this value. Example: `e8d3d2f1c0a8016400e6b9e0f6e6f6e6`.",
    },
    itemSysId: {
      type: "string",
      label: "Item Sys ID",
      description: "The `sys_id` of the catalog item or order guide. Run **Search Catalog Items** to find this value in the returned `sys_id` field. Example: `f4bf6e0ddb24c010b89d7e88f496192f`.",
    },
    asUser: {
      type: "string",
      label: "As User",
      description: "Optional `sys_id` of the employee whose user context the scripts should use. Run **Find Users** to find this value in the returned `sys_id` field. Example: `df00f24ddb24c010b89d7e88f4961980`.",
      optional: true,
    },
    quantity: {
      type: "integer",
      label: "Quantity",
      description: "Quantity to submit (maps to `sysparm_quantity`). Min 1. Example: `1`.",
      min: 1,
      default: 1,
      optional: true,
    },
    variables: {
      type: "object",
      label: "Variables",
      description: "JSON object of variable name-value pairs for the item. Run **Get Catalog Item Variables** to discover valid names. Example: `{\"justification\": \"new hire\"}`.",
      optional: true,
    },
    requestedFor: {
      type: "string",
      label: "Requested For",
      description: "Optional `sys_id` of the user this item is requested for (maps to `sysparm_requested_for`). Run **Find Users** and use its returned `sys_id` field. ServiceNow only applies it when the connected user is allowed to request for others (instance properties `glide.sc.req_for.roles` and `glide.sc.req_for.roles.default`); otherwise the item is requested for the connected user. Example: `62826bf03710200044e0bfc8bcbe5df1`.",
      optional: true,
    },
    skipMandatoryValidation: {
      type: "boolean",
      label: "Skip Mandatory Validation",
      description: "If true, ServiceNow skips its server-side check that every mandatory variable has a value (maps to `sysparm_no_validation`). Use it only when a catalog UI policy hides a mandatory variable: the portal applies UI policies before submitting, but this API does not, so a hidden mandatory variable fails with `Mandatory Variables are required`. Set it only after running **Get Catalog UI Policies**, confirming each empty mandatory variable is hidden by a policy for the chosen answers, and confirming every visible mandatory variable has a value. Never set it just to retry after that error: the submission goes through without the missing values. Default `false`. Example: `true`.",
      optional: true,
      default: false,
    },
    guideSysId: {
      type: "string",
      label: "Order Guide Sys ID",
      description: "The `sys_id` of the order guide (`sc_cat_item_guide`). Run **Search Catalog Items** with Item Type Order Guide and use its returned `sys_id` field. Example: `e8d3d2f1c0a8016400e6b9e0f6e6f6e6`.",
    },
    guideItems: {
      type: "string",
      label: "Guide Items",
      description: "JSON array of items from **Submit Order Guide**. Submit-guide rows (`quantity`, `variables` as `{name, value}` arrays) are mapped to checkout (`sysparm_quantity`, variables object). Example: `[{\"sys_id\":\"abc\",\"quantity\":\"1\",\"variables\":[{\"name\":\"location\",\"value\":\"xyz\"}]}]`.",
    },
    itemType: {
      type: "string",
      label: "Item Type",
      description: "Optional Service Catalog item type filter (maps to `sysparm_type`). ServiceNow only honors Order Guide and Record Producer; omit this to search standard catalog items. Use Order Guide before **Get Catalog Item Variables** / **Submit Order Guide**, or Record Producer before **Submit Record Producer**. Example: `Order Guide`.",
      optional: true,
      options: [
        {
          label: "Order Guide",
          value: "Order Guide",
        },
        {
          label: "Record Producer",
          value: "Record Producer",
        },
      ],
    },
    variableSysId: {
      type: "string",
      label: "Variable Sys ID",
      description: "The `sys_id` (or `id`) of a catalog variable from **Get Catalog Item Variables** (`id` / `sys_id` in the response). Used to load `question_choice` rows. Example: `e8d3d2f1c0a8016400e6b9e0f6e6f6e6`.",
    },
    requestNumber: {
      type: "string",
      label: "Request Number",
      description: "The catalog request number (`sc_request.number`) from **Checkout Cart**, **Submit Cart Order**, **Order Catalog Item**, or **Checkout Order Guide** (`number` or `request_number`). Example: `REQ0010001`.",
    },
    incidentNumber: {
      type: "string",
      label: "Incident Number",
      description: "The incident number (`incident.number`) from **Submit Record Producer** or **Create Table Record** (`number`). Example: `INC0010001`.",
    },
  },
  methods: {
    async _makeRawRequest({
      $ = this,
      headers,
      ...args
    }) {
      return axios($, {
        baseURL: `https://${this.$auth.instance_name}.service-now.com/api/now`,
        headers: {
          ...headers,
          "Authorization": `Bearer ${this.$auth.oauth_access_token}`,
        },
        ...args,
      });
    },
    async _makeRequest({ ...args }) {
      const response = await this._makeRawRequest(args);
      return response?.result;
    },
    async createTableRecord({
      table, ...args
    }) {
      return this._makeRequest({
        method: "post",
        url: `/table/${table}`,
        headers: {
          "Content-Type": "application/json",
        },
        ...args,
      });
    },
    async updateTableRecord({
      table, recordId, replace, ...args
    }) {
      return this._makeRequest({
        method: replace
          ? "put"
          : "patch",
        url: `/table/${table}/${recordId}`,
        headers: {
          "Content-Type": "application/json",
        },
        ...args,
      });
    },
    async deleteTableRecord({
      table, recordId, ...args
    }) {
      return this._makeRequest({
        method: "delete",
        url: `/table/${table}/${recordId}`,
        ...args,
      });
    },
    async getTableRecordById({
      table, recordId, ...args
    }) {
      return this._makeRequest({
        url: `/table/${table}/${recordId}`,
        ...args,
      });
    },
    async getTableRecords({
      table, ...args
    }) {
      return this._makeRequest({
        url: `/table/${table}`,
        ...args,
      });
    },
    async getRecordCountsByField({
      table, ...args
    }) {
      return this._makeRequest({
        url: `/stats/${table}`,
        ...args,
      });
    },
    _instanceBaseUrl() {
      return `https://${this.$auth.instance_name}.service-now.com`;
    },
    async searchCatalogItems({ ...args }) {
      return this._makeRequest({
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: "/items",
        ...args,
      });
    },
    async getCatalogItemVariables({
      catalogItemSysId, ...args
    }) {
      return this._makeRequest({
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: `/items/${catalogItemSysId}/variables`,
        ...args,
      });
    },
    async searchCatalogVariableOptions({
      catalogItemSysId,
      variableSysId,
      table,
      labelField,
      term,
      limit,
      ...args
    }) {
      return this._makeRawRequest({
        ...args,
        baseURL: this._instanceBaseUrl(),
        method: "post",
        url: "/angular.do",
        params: {
          sysparm_type: "sp_ref_list_data",
        },
        data: {
          table,
          q: `${labelField}LIKE${term}^ORDERBY${labelField}^ORDERBYsys_id^EQ`,
          start: 0,
          count: limit,
          sysparm_include_variables: true,
          variable_ids: variableSysId,
          sysparm_id: catalogItemSysId,
        },
        maxContentLength: 1_048_576,
        maxBodyLength: 16_384,
        maxRedirects: 0,
        timeout: 30_000,
      });
    },
    async getCatalogItemPortalPage({
      catalogItemSysId, ...args
    }) {
      return this._makeRequest({
        ...args,
        baseURL: `${this._instanceBaseUrl()}/api/now`,
        method: "get",
        url: "/sp/page",
        params: {
          id: "sc_cat_item",
          sys_id: catalogItemSysId,
        },
        maxContentLength: 1_048_576,
        maxBodyLength: 1_048_576,
        maxRedirects: 0,
        timeout: 30_000,
      });
    },
    async getGuideScriptInitialState({
      itemSysId,
      requestedFor,
      seed,
      guideSysId,
      asUser,
      ...args
    }) {
      return this._makeRawRequest({
        ...args,
        baseURL: this._instanceBaseUrl(),
        method: "get",
        url: "/api/work2/guide_script_context/initial_state",
        params: {
          item_sys_id: itemSysId,
          ...(requestedFor && {
            requested_for: requestedFor,
          }),
          ...(seed && {
            seed,
          }),
          ...(guideSysId && {
            guide_sys_id: guideSysId,
          }),
          ...(asUser && {
            as_user: asUser,
          }),
          format: "list",
          include_all_values: "true",
        },
        maxContentLength: 2_097_152,
        maxBodyLength: 262_144,
        maxRedirects: 0,
        timeout: 30_000,
      });
    },
    async evaluateGuideScriptChange({
      itemSysId,
      changedField,
      changedValue,
      currentFormValues,
      guideSysId,
      asUser,
      ...args
    }) {
      return this._makeRawRequest({
        ...args,
        baseURL: this._instanceBaseUrl(),
        method: "post",
        url: "/api/work2/guide_script_context/evaluate_change",
        headers: {
          "Content-Type": "application/json",
        },
        data: {
          item_sys_id: itemSysId,
          changed_field: changedField,
          changed_value: changedValue,
          current_form_values: currentFormValues,
          ...(guideSysId && {
            guide_sys_id: guideSysId,
          }),
          ...(asUser && {
            as_user: asUser,
          }),
          format: "list",
          include_all_values: true,
        },
        maxContentLength: 2_097_152,
        maxBodyLength: 262_144,
        maxRedirects: 0,
        timeout: 30_000,
      });
    },
    async addItemToCart({
      catalogItemSysId, ...args
    }) {
      return this._makeRequest({
        method: "post",
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: `/items/${catalogItemSysId}/add_to_cart`,
        headers: {
          "Content-Type": "application/json",
        },
        ...args,
      });
    },
    async checkoutCart({ ...args }) {
      return this._makeRequest({
        method: "post",
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: "/cart/checkout",
        headers: {
          "Content-Type": "application/json",
        },
        ...args,
      });
    },
    async submitOrder({ ...args }) {
      return this._makeRequest({
        method: "post",
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: "/cart/submit_order",
        headers: {
          "Content-Type": "application/json",
        },
        ...args,
      });
    },
    async getCart({ ...args }) {
      return this._makeRequest({
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: "/cart",
        ...args,
      });
    },
    async deleteCartItem({
      cartItemId, ...args
    }) {
      return this._makeRequest({
        method: "delete",
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: `/cart/${cartItemId}`,
        ...args,
      });
    },
    async emptyCart({
      cartSysId, ...args
    }) {
      return this._makeRequest({
        method: "delete",
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: `/cart/${cartSysId}/empty`,
        ...args,
      });
    },
    async orderNow({
      catalogItemSysId, ...args
    }) {
      return this._makeRequest({
        method: "post",
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: `/items/${catalogItemSysId}/order_now`,
        headers: {
          "Content-Type": "application/json",
        },
        ...args,
      });
    },
    async checkDelegatedItemAccess({
      catalogItemSysId, userSysId, ...args
    }) {
      return this._makeRequest({
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: `/items/${catalogItemSysId}/delegation/${userSysId}`,
        ...args,
      });
    },
    async submitRecordProducer({
      catalogItemSysId, ...args
    }) {
      return this._makeRequest({
        method: "post",
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: `/items/${catalogItemSysId}/submit_producer`,
        headers: {
          "Content-Type": "application/json",
        },
        ...args,
      });
    },
    async submitOrderGuide({
      catalogItemSysId, ...args
    }) {
      return this._makeRequest({
        method: "put",
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: `/items/${catalogItemSysId}/submit_guide`,
        headers: {
          "Content-Type": "application/json",
        },
        ...args,
      });
    },
    async checkoutOrderGuide({
      catalogItemSysId, ...args
    }) {
      return this._makeRequest({
        method: "post",
        baseURL: `${this._instanceBaseUrl()}${SERVICE_CATALOG_BASE_PATH}`,
        url: `/items/${catalogItemSysId}/checkout_guide`,
        headers: {
          "Content-Type": "application/json",
        },
        ...args,
      });
    },
    async searchKnowledgeArticles({ ...args }) {
      return this._makeRequest({
        baseURL: `${this._instanceBaseUrl()}${KNOWLEDGE_BASE_PATH}`,
        url: "/articles",
        ...args,
      });
    },
    async getKnowledgeArticle({
      articleId, ...args
    }) {
      return this._makeRequest({
        baseURL: `${this._instanceBaseUrl()}${KNOWLEDGE_BASE_PATH}`,
        url: `/articles/${articleId}`,
        ...args,
      });
    },
    // Returns the attachment file itself, not a `{ result }` envelope, so this
    // bypasses _makeRequest's `.result` extraction.
    async getKnowledgeArticleAttachment({
      articleSysId, attachmentSysId, ...args
    }) {
      return this._makeRawRequest({
        baseURL: `${this._instanceBaseUrl()}${KNOWLEDGE_BASE_PATH}`,
        url: `/articles/${articleSysId}/attachments/${attachmentSysId}`,
        responseType: "arraybuffer",
        headers: {
          Accept: "*/*",
        },
        ...args,
      });
    },
    async listKnowledgeBases({ ...args }) {
      return this.getTableRecords({
        table: KNOWLEDGE_BASE_TABLE,
        ...args,
      });
    },
    async listUsers({ ...args }) {
      return this.getTableRecords({
        table: SYS_USER_TABLE,
        ...args,
      });
    },
    async getRequests({ ...args }) {
      return this.getTableRecords({
        table: SC_REQUEST_TABLE,
        ...args,
      });
    },
    async getRequestedItems({ ...args }) {
      return this.getTableRecords({
        table: SC_REQ_ITEM_TABLE,
        ...args,
      });
    },
    // A request's RITMs, with `requested_for` falling back to the request's
    // own when the RITM has none.
    async getRequestedItemsForRequest({
      requestId, ...args
    }) {
      const items = await this.getRequestedItems({
        ...args,
        params: {
          sysparm_query: `request=${requestId}^ORDERBYnumber`,
          sysparm_fields: REQUESTED_ITEM_FIELDS.join(),
          sysparm_exclude_reference_link: true,
          sysparm_limit: MAX_LIMIT,
        },
      });
      return (items ?? []).map(({
        "request.requested_for": requestRequestedFor, ...item
      }) => ({
        ...item,
        requested_for: item.requested_for || requestRequestedFor,
      }));
    },
    // Order endpoints return only the parent request (REQ), but approvals and
    // stage are tracked on its requested items (RITMs), so those are added as
    // `requested_items`. The order has already been placed at this point, so a
    // failed lookup is reported in the result instead of thrown: a thrown error
    // could lead the caller to order again. Two-step checkout returns no
    // `request_id` and is passed through unchanged.
    async withRequestedItems({
      $, response, requestedFor,
    }) {
      const requestId = response?.request_id;
      if (!requestId) {
        return response;
      }
      let requestedItems;
      try {
        requestedItems = await this.getRequestedItemsForRequest({
          $,
          requestId,
        });
      } catch (error) {
        return {
          ...response,
          requested_items_error: `The order was placed, but its requested items could not be loaded: ${error.message}. Run Get Requested Items with request ${response.request_number ?? requestId} to retrieve them.`,
        };
      }
      const result = {
        ...response,
        requested_items: requestedItems,
      };
      const mismatched = requestedFor
        ? requestedItems.filter((item) => item.requested_for && item.requested_for !== requestedFor)
        : [];
      if (mismatched.length) {
        result.requested_for_warning = `Requested For was set to ${requestedFor}, but ServiceNow assigned ${mismatched.map(({
          number, requested_for: assigned,
        }) => `${number} to ${assigned}`).join(", ")}. The connected user is probably not allowed to request for others (glide.sc.req_for.roles); check with the ServiceNow admin, or set the item's own requested-for variable if it has one.`;
      }
      return result;
    },
    // Summary suffix naming the request and its RITMs, e.g.
    // ` - request REQ0010012 (RITM0010020)`.
    describeOrder(result) {
      const requestNumber = result?.request_number ?? result?.number;
      if (!requestNumber) {
        return "";
      }
      const ritms = (result.requested_items ?? []).map(({ number }) => number);
      return ` - request ${requestNumber}${ritms.length
        ? ` (${ritms.join(", ")})`
        : ""}${result.requested_for_warning
        ? ". Warning: Requested For was not applied"
        : ""}`;
    },
    async listConfigurationItems({ ...args }) {
      return this.getTableRecords({
        table: CMDB_CI_TABLE,
        ...args,
      });
    },
    async getQuestionChoices({ ...args }) {
      return this.getTableRecords({
        table: QUESTION_CHOICE_TABLE,
        ...args,
      });
    },
    async getIncidents({ ...args }) {
      return this.getTableRecords({
        table: INCIDENT_TABLE,
        ...args,
      });
    },
    async getCatalogUiPolicies({ ...args }) {
      return this.getTableRecords({
        table: CATALOG_UI_POLICY_TABLE,
        ...args,
      });
    },
    async getCatalogUiPolicyActions({ ...args }) {
      return this.getTableRecords({
        table: CATALOG_UI_POLICY_ACTION_TABLE,
        ...args,
      });
    },
    async getCatalogItemVariableSets({ ...args }) {
      return this.getTableRecords({
        table: IO_SET_ITEM_TABLE,
        ...args,
      });
    },
  },
};
