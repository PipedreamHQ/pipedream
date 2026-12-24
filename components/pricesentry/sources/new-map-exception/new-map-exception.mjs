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
    const lastId = this._getLastId();
    const firstRun = lastId === undefined || lastId === null || lastId === "";
    const pageSize = this.limit || 100;
    if (firstRun) {
      const { exceptions = [] } = await this.pricesentry.listMapExceptions({
        limit: pageSize,
      });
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
      this._setLastId(maxRowId(exceptions));
      return;
    }
    let cursor = Number(lastId) || 0;
    while (true) {
      const { exceptions = [] } = await this.pricesentry.listMapExceptions({
        limit: pageSize,
        afterId: cursor,
      });
      const rows = selectUnseenRows(exceptions, cursor);
      for (const exception of rows) {
        this.$emit(exception, {
          id: exception.id,
          summary: summarizeMapException(exception),
          ts: rowTimestamp(exception),
        });
      }
      const newest = maxRowId(exceptions, cursor);
      if (newest <= cursor) {
        break;
      }
      cursor = newest;
      this._setLastId(cursor);
      if (exceptions.length < pageSize) {
        break;
      }
    }
  },
  sampleEmit,
};
