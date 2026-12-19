import {
  changeEventId,
  changeSummary,
  changeTimestamp,
  collectChanges,
} from "./utils.mjs";

export const emitChanges = function (changes, monitorId, checkedAt, limit) {
  for (const {
    changeType, item,
  } of collectChanges(changes, limit)) {
    this.$emit(
      {
        change_type: changeType,
        monitor_id: monitorId,
        checked_at: checkedAt,
        ...item,
      },
      {
        id: changeEventId(changeType, item, checkedAt),
        summary: changeSummary(changeType, item),
        ts: changeTimestamp(checkedAt),
      },
    );
  }
};
