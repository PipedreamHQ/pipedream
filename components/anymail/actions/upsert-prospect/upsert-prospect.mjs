import anymail from "../../anymail.app.mjs";

export default {
  key: "anymail-upsert-prospect",
  name: "Create or Update Prospect",
  description: "Creates a prospect, or updates the one with the same email. Fields left empty keep their current value. Can also add the prospect to a campaign. [See the docs](https://developers.anymail.watch/prospects/)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    anymail,
    email: {
      propDefinition: [
        anymail,
        "email",
      ],
    },
    firstName: {
      type: "string",
      label: "First Name",
      optional: true,
    },
    lastName: {
      type: "string",
      label: "Last Name",
      optional: true,
    },
    companyName: {
      type: "string",
      label: "Company Name",
      optional: true,
    },
    timezone: {
      type: "string",
      label: "Time Zone",
      description: "IANA name, for example `Europe/Warsaw`.",
      optional: true,
    },
    customFields: {
      type: "object",
      label: "Custom Fields",
      description: "Snippet values, for example `{\"role\": \"CTO\"}`.",
      optional: true,
    },
    campaignId: {
      propDefinition: [
        anymail,
        "campaignId",
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    const {
      anymail, email, campaignId,
    } = this;
    const customFields = typeof this.customFields === "string"
      ? JSON.parse(this.customFields)
      : this.customFields;
    // PATCH sets omitted name fields to null and custom_fields to {}, so empty inputs fall back to what is stored.
    // company_name is sent only when given: the API leaves the company as it is when the field is omitted.
    const buildData = (full = {}) => ({
      email,
      first_name: this.firstName || full.first_name || null,
      last_name: this.lastName || full.last_name || null,
      timezone: this.timezone || full.timezone || null,
      ...(this.companyName
        ? {
          company_name: this.companyName,
        }
        : {}),
      custom_fields: {
        ...full.custom_fields,
        ...customFields,
      },
    });
    const update = async (id) => anymail.updateProspect({
      $,
      id,
      data: buildData(await anymail.getProspect({
        $,
        id,
      })),
    });

    let existing = await anymail.findProspectByEmail({
      $,
      email,
    });
    let id = existing?.id;
    if (existing) {
      await update(id);
    } else {
      try {
        ({ id } = await anymail.createProspect({
          $,
          data: buildData(),
        }));
      } catch (err) {
        // Another run created the same prospect after our lookup: update it instead.
        if (err?.response?.status !== 409) throw err;
        existing = await anymail.findProspectByEmail({
          $,
          email,
        });
        if (!existing) throw err;
        id = existing.id;
        await update(id);
      }
    }

    let enrollment;
    if (campaignId) {
      const { data: [
        row,
      ] } = await anymail.addProspectsToCampaign({
        $,
        campaignId,
        data: {
          prospect_ids: [
            id,
          ],
        },
      });
      enrollment = row;
    }

    const prospect = await anymail.getProspect({
      $,
      id,
    });
    $.export("$summary", `${existing
      ? "Updated"
      : "Created"} prospect ${email}${enrollment
      ? `, campaign: ${enrollment.result}`
      : ""}`);
    return {
      ...prospect,
      created: !existing,
      ...(enrollment
        ? {
          enrollment,
        }
        : {}),
    };
  },
};
