import app from "../../tiktok_ads_manager.app.mjs";

export default {
  key: "tiktok_ads_manager-list-locations",
  name: "List Locations",
  description:
    "Find targeting location IDs for **Create Smart+ Ad Group**. Search by name, for example `United States`."
    + " [See the documentation](https://business-api.tiktok.com/portal/docs/marketing-api/v1.3)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    app,
    advertiserId: {
      propDefinition: [
        app,
        "advertiserId",
      ],
    },
    objectiveType: {
      propDefinition: [
        app,
        "objectiveType",
      ],
      description: "Objective of the campaign. Example: `WEB_CONVERSIONS`.",
      options: [
        "WEB_CONVERSIONS",
        "APP_PROMOTION",
        "LEAD_GENERATION",
      ],
    },
    placements: {
      propDefinition: [
        app,
        "placements",
      ],
      description: "Defaults to TikTok. Example: `[\"PLACEMENT_TIKTOK\"]`.",
      optional: true,
    },
    query: {
      type: "string",
      label: "Name Contains",
      description: "Case-insensitive filter. Recommended, since the full list is large. Example: `United States`.",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.app.listRegions({
      $,
      params: {
        advertiser_id: this.advertiserId,
        objective_type: this.objectiveType,
        placements: JSON.stringify(this.placements?.length
          ? this.placements
          : [
            "PLACEMENT_TIKTOK",
          ]),
      },
    });
    const query = this.query?.toLowerCase();
    const regions = (response.data?.region_info ?? [])
      .filter((region) => !query || region.name?.toLowerCase().includes(query))
    // `next_level_ids` lists every child location and can run to thousands of IDs
      .map(({
        location_id: locationId, name, level, area_type: areaType,
      }) => ({
        location_id: locationId,
        name,
        level,
        area_type: areaType,
      }));
    $.export("$summary", `Found ${regions.length} location(s)`);
    return regions;
  },
};
