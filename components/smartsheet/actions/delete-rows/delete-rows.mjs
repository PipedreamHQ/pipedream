import { MAX_SUMMARY_ROW_IDS } from "../../common/constants.mjs";
import { parseRowIds } from "../../common/utils.mjs";
import smartsheet from "../../smartsheet.app.mjs";

export default {
  key: "smartsheet-delete-rows",
  name: "Delete Rows",
  description:
    "Delete one or more rows from a sheet by row ID. This is permanent and cannot be undone."
    + " Row IDs that no longer exist are skipped and returned in `notFoundRowIds`, so repeating a delete succeeds. Child rows of a deleted row are deleted too."
    + " Use **Get Sheet** or **Search** to find row IDs first."
    + " [See the documentation](https://developers.smartsheet.com/api/smartsheet/openapi/rows/delete-rows)",
  version: "0.2.0",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    smartsheet,
    sheetId: {
      propDefinition: [
        smartsheet,
        "sheetIdOrUrl",
      ],
    },
    rowIds: {
      type: "string",
      label: "Row IDs",
      description:
        "Comma-separated list of row IDs to delete, or a JSON array."
        + " Example: `1234567890, 9876543210`, `[1234567890, 9876543210]` or `[\"1234567890\", \"9876543210\"]`."
        + " Use **Get Sheet** to find row IDs.",
    },
  },
  async run({ $ }) {
    const rowIds = parseRowIds(this.rowIds);
    const sheetId = await this.smartsheet.resolveSheetId(this.sheetId, {
      $,
    });
    const response = await this.smartsheet.deleteRows(sheetId, {
      $,
      params: {
        ids: rowIds.join(","),
        ignoreRowsNotFound: true,
      },
    });
    const deletedRowIds = response.result || [];
    const deleted = new Set(deletedRowIds.map(String));
    const notFoundRowIds = rowIds.filter((id) => !deleted.has(String(Number(id))));
    const shownNotFound = notFoundRowIds.slice(0, MAX_SUMMARY_ROW_IDS).join(", ");
    const moreNotFound = notFoundRowIds.length > MAX_SUMMARY_ROW_IDS
      ? ` and ${notFoundRowIds.length - MAX_SUMMARY_ROW_IDS} more`
      : "";
    const notFoundSummary = notFoundRowIds.length
      ? `; ${notFoundRowIds.length} of ${rowIds.length} requested row ID(s) not found: ${shownNotFound}${moreNotFound}`
      : "";
    $.export("$summary", `Deleted ${deletedRowIds.length} row(s) from sheet ${sheetId}${notFoundSummary}`);
    return {
      ...response,
      notFoundRowIds,
    };
  },
};
