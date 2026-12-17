import pipedriveApp from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-search-notes",
  name: "Search Notes",
  description: "Finds notes in Pipedrive, optionally only those attached to one lead, deal, person, organization or project, created by one user, in a date range, or containing a search term. Use it to read a record's notes or to review notes before **Remove Duplicate Notes**. Get the record IDs with **Get All Leads**, **List Deals**, **List Persons**, **List Organizations**, **List Projects** and **List User ID Options**. The `searchTerm` is matched case-insensitively against note content after the notes are fetched, so combine it with a record ID or `maxResults` to keep the request small. To add a note use **Add Note** instead. Returns an array of note objects with `id`, `content`, `add_time` and the IDs of the records they are attached to. Example: dealId=`318`, searchTerm=`contract` → the notes on deal 318 that mention \"contract\". [See the documentation](https://developers.pipedrive.com/docs/api/v1/Notes#getNotes)",
  version: "0.0.14",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  props: {
    pipedriveApp,
    searchTerm: {
      type: "string",
      label: "Search Term",
      description: "Only return notes whose content contains this text, ignoring case, e.g. `contract`.",
      optional: true,
    },
    leadId: {
      propDefinition: [
        pipedriveApp,
        "leadId",
      ],
      description: "Only return notes attached to this lead (UUID). Use **Get All Leads** or **Search Leads** to get it, e.g. `adf21080-0e10-11eb-879b-05d71fb426ec`.",
    },
    dealId: {
      propDefinition: [
        pipedriveApp,
        "dealId",
      ],
      description: "Only return notes attached to this deal. Use **List Deals** to get it, e.g. `318`.",
    },
    personId: {
      propDefinition: [
        pipedriveApp,
        "personId",
      ],
      description: "Only return notes attached to this person. Use **Search Persons** or **List Persons** to get it, e.g. `1042`.",
    },
    organizationId: {
      propDefinition: [
        pipedriveApp,
        "organizationId",
      ],
      description: "Only return notes attached to this organization. Use **List Organizations** to get it, e.g. `77`.",
    },
    userId: {
      propDefinition: [
        pipedriveApp,
        "userId",
      ],
      description: "Only return notes created by this user. Use **List User ID Options** to get it, e.g. `12345678`.",
    },
    projectId: {
      propDefinition: [
        pipedriveApp,
        "projectId",
      ],
      description: "Only return notes attached to this project. Use **List Projects** to get it, e.g. `5`.",
    },
    sortField: {
      type: "string",
      label: "Sort Field",
      description: "The field name to sort by",
      options: [
        "id",
        "user_id",
        "deal_id",
        "org_id",
        "person_id",
        "content",
        "add_time",
        "update_time",
      ],
      optional: true,
    },
    sortDirection: {
      type: "string",
      label: "Sort Direction",
      description: "The direction to sort the results in",
      options: [
        "ASC",
        "DESC",
      ],
      default: "DESC",
      optional: true,
    },
    startDate: {
      type: "string",
      label: "Start Date",
      description: "Only return notes added on or after this date, as `YYYY-MM-DD`, e.g. `2026-01-01`.",
      optional: true,
    },
    endDate: {
      type: "string",
      label: "End Date",
      description: "Only return notes added on or before this date, as `YYYY-MM-DD`, e.g. `2026-03-31`.",
      optional: true,
    },
    pinnedToLeadFlag: {
      type: "boolean",
      label: "Pinned to Lead Flag",
      description: "If `true`, the results are filtered by note to lead pinning state",
      optional: true,
    },
    pinnedToDealFlag: {
      type: "boolean",
      label: "Pinned to Deal Flag",
      description: "If `true`, the results are filtered by note to deal pinning state",
      optional: true,
    },
    pinnedToOrganizationFlag: {
      type: "boolean",
      label: "Pinned to Organization Flag",
      description: "If `true`, the results are filtered by note to organization pinning state",
      optional: true,
    },
    pinnedToPersonFlag: {
      type: "boolean",
      label: "Pinned to Person Flag",
      description: "If `true`, the results are filtered by note to person pinning state",
      optional: true,
    },
    pinnedToProjectFlag: {
      type: "boolean",
      label: "Pinned to Project Flag",
      description: "If `true`, the results are filtered by note to project pinning state",
      optional: true,
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "The maximum number of notes to fetch, e.g. `50`. Omit to fetch every matching note. The `searchTerm` filter is applied after this limit.",
      optional: true,
    },
  },
  async run({ $ }) {
    let notes = await this.pipedriveApp.getPaginatedResources({
      fn: this.pipedriveApp.getNotes,
      params: {
        user_id: this.userId,
        lead_id: this.leadId,
        deal_id: this.dealId,
        person_id: this.personId,
        org_id: this.organizationId,
        project_id: this.projectId,
        sort: this.sortField
          ? `${this.sortField} ${this.sortDirection}`
          : undefined,
        pinned_to_lead_flag: this.pinnedToLeadFlag === true
          ? 1
          : undefined,
        pinned_to_deal_flag: this.pinnedToDealFlag === true
          ? 1
          : undefined,
        pinned_to_organization_flag: this.pinnedToOrganizationFlag === true
          ? 1
          : undefined,
        pinned_to_person_flag: this.pinnedToPersonFlag === true
          ? 1
          : undefined,
        pinned_to_project_flag: this.pinnedToProjectFlag === true
          ? 1
          : undefined,
        start_date: this.startDate,
        end_date: this.endDate,
      },
      max: this.maxResults,
    });

    if (this.searchTerm) {
      notes = notes.filter((note) =>
        note.content?.toLowerCase().includes(this.searchTerm.toLowerCase()));
    }

    $.export("$summary", `Successfully found ${notes.length} note${notes.length === 1
      ? ""
      : "s"}`);
    return notes;
  },
};
