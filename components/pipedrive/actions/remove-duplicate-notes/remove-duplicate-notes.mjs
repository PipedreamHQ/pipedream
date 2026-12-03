import { axios } from "@pipedream/platform";
import { decode } from "html-entities";
import pipedriveApp from "../../pipedrive.app.mjs";

export default {
  key: "pipedrive-remove-duplicate-notes",
  name: "Remove Duplicate Notes",
  description: "Permanently deletes duplicate notes. Always ask the user to confirm (or to narrow to a record) before calling this without a record ID, and do not call it until they answer; an account-wide request such as \"delete all duplicate notes\" needs that confirmation first. Finds the notes attached to the given Pipedrive record(s) and permanently deletes later copies of identical notes (compared ignoring case and surrounding whitespace), keeping the oldest by creation time. Pass at least one record ID (lead, deal, person, organization, user or project): with none, it scans and deletes duplicates across every note in the account. Deletion cannot be undone, so use **Search Notes** to review the notes first. Returns the unique notes that remain and the duplicates removed, each paired with the original it copied. Example: personId=42 → deletes the repeated notes on person 42 and returns the remaining unique notes with `duplicatesFound`. [See the documentation](https://developers.pipedrive.com/docs/api/v1/Notes#getNotes) for getting notes and [the delete note reference](https://developers.pipedrive.com/docs/api/v1/Notes#deleteNote)",
  version: "1.0.0",
  ai: "optimized",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  props: {
    pipedriveApp,
    leadId: {
      type: "string",
      label: "Lead ID",
      description: "ID (UUID) of the lead whose notes to deduplicate, e.g. `adf21080-0e10-11eb-879b-05d71fb426ec`. Use **Get All Leads** to get it.",
      optional: true,
    },
    dealId: {
      type: "string",
      label: "Deal ID",
      description: "ID of the deal whose notes to deduplicate, e.g. `123`. Use **List Deals** to get it.",
      optional: true,
    },
    personId: {
      type: "integer",
      label: "Person ID",
      description: "ID of the person whose notes to deduplicate, e.g. `42`. Use **List Persons** to get it.",
      optional: true,
    },
    organizationId: {
      type: "integer",
      label: "Organization ID",
      description: "ID of the organization whose notes to deduplicate, e.g. `7`. Use **List Organizations** to get it.",
      optional: true,
    },
    userId: {
      type: "integer",
      label: "User ID",
      description: "ID of the user who created the notes, e.g. `12345678`. Filters notes by their creator. Use **List User ID Options** to get it.",
      optional: true,
    },
    projectId: {
      type: "string",
      label: "Project ID",
      description: "ID of the project whose notes to deduplicate, e.g. `5`. Use **List Projects** to get it.",
      optional: true,
    },
    keyword: {
      type: "string",
      label: "Keyword",
      description: "Only remove duplicate notes that contain this keyword, e.g. `fence check`",
      optional: true,
    },
  },
  methods: {
    // Pipedrive answers a successful note delete with HTTP 410 and `{success: true}`
    // on some hosts, which the SDK's deleteNote reports as an error, so this calls
    // the endpoint directly and accepts 410 as success.
    removeNote({
      $, noteId,
    }) {
      const { $auth } = this.pipedriveApp;
      return axios($, {
        method: "DELETE",
        url: `${$auth.api_domain}/api/v1/notes/${encodeURIComponent(noteId)}`,
        headers: {
          Authorization: `Bearer ${$auth.oauth_access_token}`,
        },
        validateStatus: (status) => (status >= 200 && status < 300) || status === 410,
      });
    },
    getDuplicateNotes(notes) {
      const seenContent = new Map();
      const uniqueNotes = [];
      const duplicates = [];

      // Sort notes by add_time (ascending) to keep the oldest duplicate
      const sortedNotes = notes.sort((a, b) => {
        const dateA = new Date(a.add_time);
        const dateB = new Date(b.add_time);
        return dateA - dateB;
      });

      for (const note of sortedNotes) {
        // Normalize content by removing extra whitespace and converting to lowercase
        const decodedContent = decode(note.content || "");
        const normalizedContent = decodedContent?.replace(/^\s*<br\s*\/?>|<br\s*\/?>\s*$/gi, "").trim()
          .toLowerCase();

        if (!normalizedContent) {
          // Skip notes with empty content
          continue;
        }

        if (seenContent.has(normalizedContent)) {
          // This is a duplicate
          duplicates.push({
            duplicate: note,
            original: seenContent.get(normalizedContent),
          });
        } else {
          // This is the first occurrence
          seenContent.set(normalizedContent, note);
          uniqueNotes.push(note);
        }
      }

      return {
        uniqueNotes,
        duplicates,
        duplicateCount: duplicates.length,
      };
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
      },
    });

    if (this.keyword) {
      notes = notes.filter((note) =>
        note.content?.toLowerCase().includes(this.keyword.toLowerCase()));
    }

    let result = {
      notes,
      totalNotes: notes.length,
    };

    const {
      uniqueNotes, duplicates, duplicateCount,
    } = this.getDuplicateNotes(notes);

    for (const note of duplicates) {
      await this.removeNote({
        $,
        noteId: note.duplicate.id,
      });
    }

    result = {
      notes: uniqueNotes,
      totalNotes: uniqueNotes.length,
      duplicatesFound: duplicateCount,
      duplicates: duplicates,
      originalCount: notes.length,
    };

    $.export("$summary", `Found ${notes.length} total note(s), removed ${duplicateCount} duplicate(s), returning ${uniqueNotes.length} unique note(s)`);

    return result;
  },
};
