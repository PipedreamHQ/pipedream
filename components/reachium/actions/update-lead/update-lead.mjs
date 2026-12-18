import { ConfigurationError } from "@pipedream/platform";
import reachium from "../../reachium.app.mjs";
import {
  LEAD_STATUSES,
  LEAD_TAGS,
} from "../../common/constants.mjs";
import { parseArray } from "../../common/utils.mjs";

export default {
  key: "reachium-update-lead",
  name: "Update Lead",
  description: "Update a lead in the Reachium workspace: set its status, replace its notes, and add or remove tags."
    + " Use **Find Lead** or **List Campaign Leads** first to get the lead ID. Provide at least one field to change."
    + " Returns `updated` (the fields and tags actually written), the lead's full `tags` list after the update,"
    + " and `warnings`. Fails if Reachium reports that a requested change was not applied."
    + " Important: adding any tag except `follow_up_later` permanently ends the lead's active campaign sequences,"
    + " and removing the tag later does not restart them. Changing `status` alone never stops outreach;"
    + " add the `do_not_contact` tag for that."
    + " Requires an API key with the `write` scope."
    + " [See the documentation](https://app.reachium.io/api/v1/openapi.json)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    readOnlyHint: false,
    destructiveHint: true,
    openWorldHint: true,
  },
  props: {
    reachium,
    leadId: {
      propDefinition: [
        reachium,
        "leadId",
      ],
    },
    status: {
      type: "string",
      label: "Status",
      description: "The lead's new status in this workspace. One of `new`, `active`, `contacted`, `qualified`,"
        + " `lost`, `unsubscribed`, e.g. `qualified`. Changing the status does not stop campaign sequences,"
        + " not even `unsubscribed`; add the `do_not_contact` tag in `addTags` to stop outreach.",
      options: LEAD_STATUSES,
      optional: true,
    },
    notes: {
      type: "string",
      label: "Notes",
      description: "Replaces the lead's notes (max 2000 characters), e.g. `Asked for pricing, follow up in March`."
        + " Pass an empty string to clear the notes.",
      optional: true,
    },
    addTags: {
      type: "string[]",
      label: "Add Tags",
      description: "Tags to add to the lead, e.g. `[\"positive_reply\"]`. Valid values: `positive_reply`, `not_a_fit`,"
        + " `booked_in`, `no_engagement`, `off_platform_activity`, `follow_up_later`, `do_not_contact`, `customer`."
        + " Every tag except `follow_up_later` permanently ends the lead's active campaign sequences.",
      options: LEAD_TAGS,
      optional: true,
    },
    removeTags: {
      type: "string[]",
      label: "Remove Tags",
      description: "Tags to remove from the lead, e.g. `[\"follow_up_later\"]`. Same valid values as `addTags`."
        + " Removing a tag does not restart sequences that the tag ended.",
      options: LEAD_TAGS,
      optional: true,
    },
  },
  async run({ $ }) {
    const addTags = parseArray(this.addTags);
    const removeTags = parseArray(this.removeTags);
    const data = {
      status: this.status,
      notes: this.notes,
      add_tags: addTags,
      remove_tags: removeTags,
    };
    if (Object.values(data).every((value) => value === undefined)) {
      throw new ConfigurationError("Provide at least one of Status, Notes, Add Tags or Remove Tags.");
    }
    const { data: result } = await this.reachium.updateLead({
      $,
      leadId: this.leadId,
      data,
    });

    // Reachium answers 200 even when a tag could not be written: the change is
    // then missing from `updated` and explained in `warnings`.
    const updated = result.updated ?? [];
    const warnings = result.warnings ?? [];
    const requested = [
      ...(this.status !== undefined
        ? [
          "status",
        ]
        : []),
      ...(this.notes !== undefined
        ? [
          "notes",
        ]
        : []),
      ...(addTags ?? []).map((tag) => `tag:+${tag}`),
      ...(removeTags ?? []).map((tag) => `tag:-${tag}`),
    ];
    const failed = requested.filter((change) => !updated.includes(change));
    if (failed.length) {
      throw new Error(`Reachium did not apply ${failed.join(", ")} to lead ${result.lead_id}.`
        + ` Applied: ${updated.join(", ") || "nothing"}.`
        + ` ${warnings.join(" ")}`.trimEnd());
    }

    $.export("$summary", `Updated lead ${result.lead_id} (${updated.join(", ")})`
      + (warnings.length
        ? `. Warnings: ${warnings.join(" ")}`
        : ""));
    return result;
  },
};
