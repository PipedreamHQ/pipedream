import fonciq from "../../fonciq.app.mjs";
import { APP_DESCRIPTION_FR, APP_DESCRIPTION_EN } from "../../common/copy.mjs";

export default {
  key: "fonciq-list-watches",
  name: "List Watches",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  ai: "optimized",
  description: `${APP_DESCRIPTION_FR} Liste les surveillances de lots du compte (portée watches:write). / ${APP_DESCRIPTION_EN} Lists the account's lot watches (scope watches:write).`,
  props: {
    fonciq,
    lot: {
      propDefinition: [fonciq, "lot"],
      optional: true,
      description: "Ne garder que les surveillances de ce lot, ex. `1234567`. / Keep only the watches on this lot, e.g. `1234567`.",
    },
  },
  async run({ $ }) {
    const body = await this.fonciq.listWatches($);
    const watches = body.watches || [];
    const lotFilter = (this.lot || "").trim();
    const filtered = lotFilter ? watches.filter((w) => w.lot === lotFilter) : watches;
    $.export("$summary", `${filtered.length} watch(es)`);
    return filtered;
  },
};


