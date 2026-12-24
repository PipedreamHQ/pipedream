import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import pricesentry from "../../pricesentry.app.mjs";
import { MAX_FIRST_RUN_EVENTS } from "../../common/constants.mjs";
import {
  maxRowId,
  observationMatchesChange,
  rowTimestamp,
  selectUnseenRows,
  summarizeObservation,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "pricesentry-new-price-or-stock-change",
  name: "New Price or Stock Change",
  description: "Emit new observations when PriceSentry detects a competitor price change or stock-state change. Polls the observations API and emits each observation once. [See the documentation](https://pricesentry.listingrail.com/mcp)",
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
    itemId: {
      propDefinition: [
        pricesentry,
        "itemId",
      ],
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
      return this.db.get("lastObservationId");
    },
    _setLastId(id) {
      this.db.set("lastObservationId", id);
    },
  },
  async run() {
    const lastId = this._getLastId();
    const firstRun = lastId === undefined || lastId === null || lastId === "";
    const pageSize = this.limit || 100;
    if (firstRun) {
      const { observations = [] } = await this.pricesentry.listObservations({
        itemId: this.itemId,
        limit: pageSize,
      });
      const rows = selectUnseenRows(observations, lastId, {
        filterFn: observationMatchesChange,
        maxEvents: MAX_FIRST_RUN_EVENTS,
      });
      for (const observation of rows) {
        this.$emit(observation, {
          id: observation.id,
          summary: summarizeObservation(observation),
          ts: rowTimestamp(observation),
        });
      }
      this._setLastId(maxRowId(observations));
      return;
    }
    let cursor = Number(lastId) || 0;
    while (true) {
      const { observations = [] } = await this.pricesentry.listObservations({
        itemId: this.itemId,
        limit: pageSize,
        afterId: cursor,
      });
      const rows = selectUnseenRows(observations, cursor, {
        filterFn: observationMatchesChange,
      });
      for (const observation of rows) {
        this.$emit(observation, {
          id: observation.id,
          summary: summarizeObservation(observation),
          ts: rowTimestamp(observation),
        });
      }
      const newest = maxRowId(observations, cursor);
      if (newest <= cursor) {
        break;
      }
      cursor = newest;
      this._setLastId(cursor);
      if (observations.length < pageSize) {
        break;
      }
    }
  },
  sampleEmit,
};
