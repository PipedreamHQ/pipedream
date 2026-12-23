import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import pricesentry from "../../pricesentry.app.mjs";
import { MAX_FIRST_RUN_EVENTS } from "../../common/constants.mjs";
import {
  maxRowId,
  rowTimestamp,
  selectUnseenRows,
  summarizeMapException,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "pricesentry-new-map-exception",
  name: "New MAP Exception",
  description: "Emit new MAP price-floor exceptions from PriceSentry when a competitor advertises below the tracked floor. Polls the map exceptions API and emits each exception once. [See the documentation](https://pricesentry.listingrail.com/mcp)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    pricesentry,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    limit: {
      propDefinition: [
        pricesentry,
        "limit",
      ],
    },
  },
  methods: {
    _getLastId() {
      return this.db.get("lastMapExceptionId");
    },
    _setLastId(id) {
      this.db.set("lastMapExceptionId", id);
    },
  },
  async run() {
    const { exceptions = [] } = await this.pricesentry.listMapExceptions({
      limit: this.limit,
    });
    const lastId = this._getLastId();
    const rows = selectUnseenRows(exceptions, lastId, {
      maxEvents: MAX_FIRST_RUN_EVENTS,
    });
    for (const exception of rows) {
      this.$emit(exception, {
        id: exception.id,
        summary: summarizeMapException(exception),
        ts: rowTimestamp(exception),
      });
    }
    const newest = maxRowId(exceptions, lastId);
    if (newest) {
      this._setLastId(newest);
    }
  },
  sampleEmit,
};
