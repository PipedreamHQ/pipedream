import base from "../common/polling.mjs";

export default {
  ...base,
  key: "nethunt_crm-record-updated",
  name: "Record Updated",
  description: "Emit new event for every updated record. [See legacy docs](https://nethunt.com/integration-api#updated-record) and [v2 docs](https://nethunt.com/api/v2/docs#tag/records/GET/api/v2/folders/{folderId}/records)",
  version: "0.0.2",
  type: "source",
  methods: {
    ...base.methods,
    async fetchData(opts) {
      return this.nethuntCrm.listRecentlyUpdatedRecordsInFolder(opts);
    },
    emitEvents(data) {
      for (const record of data) {
        this.$emit(record, {
          id: record.id,
          summary: `Updated record: ${record.fields.Name}`,
          ts: record.updatedAt,
        });
      }
    },
  },
};
