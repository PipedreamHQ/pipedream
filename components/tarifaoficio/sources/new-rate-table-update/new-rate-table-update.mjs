import tarifaoficio from "../../tarifaoficio.app.mjs";
import {
  buildRateTableEvent,
  buildRateTableEventId,
  fingerprintRateTable,
  parseDataUpdatedTimestamp,
  summarizeRateTableEvent,
} from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "tarifaoficio-new-rate-table-update",
  name: "New Rate Table Update",
  description: "Emit new event when TarifaOficio USA publishes a new rate table snapshot for its 10 trades and 50 states. Polls the public catalog on the configured timer and emits one event whenever the `data_updated` value or catalog pricing changes. Use **List Trades** and **List States** in later steps for full details. [See the documentation](https://tarifa.listingrail.com/openapi.json)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    tarifaoficio,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: 60 * 60 * 24,
      },
    },
  },
  methods: {
    _getLastFingerprint() {
      return this.db.get("lastFingerprint");
    },
    _setLastFingerprint(fingerprint) {
      this.db.set("lastFingerprint", fingerprint);
    },
  },
  async run() {
    const [
      tradesResponse,
      statesResponse,
    ] = await Promise.all([
      this.tarifaoficio.listTrades(),
      this.tarifaoficio.listStates(),
    ]);
    const event = buildRateTableEvent(tradesResponse, statesResponse);
    const fingerprint = fingerprintRateTable(event);
    if (fingerprint === this._getLastFingerprint()) {
      return;
    }
    this.$emit(event, {
      id: buildRateTableEventId(fingerprint),
      summary: summarizeRateTableEvent(event),
      ts: parseDataUpdatedTimestamp(event.data_updated),
    });
    this._setLastFingerprint(fingerprint);
  },
  sampleEmit,
};
