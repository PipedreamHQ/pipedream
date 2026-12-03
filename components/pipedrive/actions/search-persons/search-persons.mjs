import { ConfigurationError } from "@pipedream/platform";
import constants from "../../common/constants.mjs";
import { parseObject } from "../../common/utils.mjs";
import pipedriveApp from "../../pipedrive.app.mjs";
import { formatCustomFields } from "../../common/utils.mjs";

export default {
  key: "pipedrive-search-persons",
  name: "Search persons",
  description: "Searches persons in Pipedrive by a required search `term` matched against name, email, phone, notes and custom fields, optionally only within one organization. Always pass `term` (at least 2 characters, or 1 with `exactMatch`): the search cannot run without it, so to list persons without a term use **List Persons** instead. Use it to find a person's id from a name or email before calling **Update Person**, **Add Deal**, **Merge Persons** or **Get Person Details**. Returns `data.items`, each with a `result_score` and an `item` holding the person's `id`, `name`, `emails`, `phones` and `organization`; returns nothing when no person matches. Example: term=`jane@acme.com`, fields=`[\"email\"]`, exactMatch=`true` → the person whose email is jane@acme.com. [See the documentation](https://developers.pipedrive.com/docs/api/v2/Persons#searchPersons)",
  version: "0.1.27",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    pipedriveApp,
    term: {
      type: "string",
      label: "Search Term",
      description: "Required. The text to search for, such as a name, email or phone number, e.g. `Jane Doe` or `jane@acme.com`. At least 2 characters, or 1 when `exactMatch` is true.",
    },
    fields: {
      type: "string[]",
      label: "Search Fields",
      description: "An array containing fields to perform the search from. Defaults to all of them.",
      optional: true,
      options: constants.FIELD_OPTIONS,
    },
    exactMatch: {
      type: "boolean",
      label: "Exact Match",
      description: "When enabled, only full exact matches against the given term are returned. It is not case sensitive.",
      optional: true,
    },
    organizationId: {
      propDefinition: [
        pipedriveApp,
        "organizationId",
      ],
      description: "Only return persons of this organization, e.g. `77`. Use **List Organizations** to get it. At most 2000 persons of the organization are searched.",
    },
    includeFields: {
      type: "string",
      label: "Include Fields",
      description: "Supports including optional fields in the results which are not provided by default.",
      optional: true,
      options: constants.INCLUDE_FIELDS_OPTIONS,
    },
    start: {
      type: "integer",
      label: "Pagination Start",
      description: "Pagination start. Note that the pagination is based on main results and does not include related items when using `search_for_related_items` parameter.",
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Items shown per page",
      optional: true,
    },
    includeAllCustomFields: {
      propDefinition: [
        pipedriveApp,
        "includeAllCustomFields",
      ],
    },
  },
  async run({ $ }) {
    const term = this.term?.trim();
    const minLength = this.exactMatch
      ? 1
      : 2;
    if (!term || term.length < minLength) {
      throw new ConfigurationError(`\`term\` is required and must be at least ${minLength} character${minLength === 1
        ? ""
        : "s"}. To list persons without a search term, use **List Persons**.`);
    }

    try {
      const resp =
        await this.pipedriveApp.searchPersons({
          term,
          fields: parseObject(this.fields),
          exact_match: this.exactMatch,
          org_id: this.organizationId,
          include_fields: this.includeFields,
          start: this.start,
          limit: this.limit,
        });

      if (!resp?.data?.items?.length) {
        $.export("$summary", "No persons found");
        return;
      }

      if (this.includeAllCustomFields) {
        resp.data.items = await formatCustomFields(
          resp,
          this.pipedriveApp.getPersons.bind(this),
          this.pipedriveApp.getPersonCustomFields.bind(this),
        );
      }

      $.export("$summary", `Successfully found ${resp.data?.items.length || 0} persons`);

      return resp;

    } catch ({ error }) {
      throw new ConfigurationError(error);
    }
  },
};
