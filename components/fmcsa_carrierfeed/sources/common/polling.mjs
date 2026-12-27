import { MAX_FIRST_RUN_EVENTS } from "../../common/constants.mjs";
import {
  carrierEventId,
  timestampOrNow,
} from "../../common/utils.mjs";

export default {
  async _emitCarriers(carriers, summaryPrefix) {
    if (!Array.isArray(carriers)) {
      return;
    }
    const initialized = this.db.get("initialized");
    const rows = initialized
      ? carriers
      : carriers.slice(0, MAX_FIRST_RUN_EVENTS);
    for (const row of rows) {
      await this.$emit(row, {
        id: carrierEventId(row),
        summary: `${summaryPrefix} ${row.legal_name} (USDOT ${row.dot_number}) in ${row.phy_city}, ${row.phy_state}`,
        ts: timestampOrNow(row.add_date),
      });
    }
    if (!initialized) {
      this.db.set("initialized", true);
    }
  },
};
