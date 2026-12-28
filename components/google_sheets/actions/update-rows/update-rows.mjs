import { ConfigurationError } from "@pipedream/platform";
import googleSheets from "../../google_sheets.app.mjs";
import {
  getHeaders, mapRowObjectToColumns,
} from "../../common/ai-utils.mjs";

function indexToColumnLetter(index) {
  let letter = "";
  let i = index;
  while (i >= 0) {
    letter = String.fromCharCode((i % 26) + 65) + letter;
    i = Math.floor(i / 26) - 1;
  }
  return letter;
}

export default {
  key: "google_sheets-update-rows",
  name: "Update Rows",
  description:
    "Update specific rows in a Google Sheets worksheet."
    + " Pass an array of updates, each with a `row` number and"
    + " `values`."
    + " Example: `[{\"row\": 3, \"values\": {\"Status\":"
    + " \"Complete\", \"Score\": 95}}]`."
    + " Use **Find Rows** or **Read Rows** to discover row"
    + " numbers first."
    + " Use **Get Spreadsheet Info** to discover column header"
    + " names."
    + " Only specified columns are updated when using object"
    + " values — unspecified columns are left unchanged."
    + " Object keys are matched to headers case-insensitively"
    + " (an exact match wins). If any key in any update matches"
    + " no header, the action fails with the list of available"
    + " headers and no rows are updated."
    + " [See the documentation](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/batchUpdate)",
  version: "2.0.0",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    googleSheets,
    spreadsheetId: {
      type: "string",
      label: "Spreadsheet ID",
      description:
        "The spreadsheet ID from the Google Sheets URL.",
    },
    sheetName: {
      type: "string",
      label: "Worksheet Name",
      description:
        "The worksheet (tab) name. Use **Get Spreadsheet Info**"
        + " to discover worksheet names.",
    },
    updates: {
      type: "string",
      label: "Updates",
      description:
        "JSON array of update objects. Each object has `row`"
        + " (1-indexed row number) and `values` (object with"
        + " header keys or array of positional values). Object"
        + " keys must match column headers (case-insensitive);"
        + " an unknown key fails the whole batch."
        + " Example: `[{\"row\": 3, \"values\": {\"Status\":"
        + " \"Complete\"}}]`.",
    },
    hasHeaders: {
      type: "boolean",
      label: "Has Headers",
      description:
        "Whether row 1 contains column headers. Default: `true`.",
      optional: true,
      default: true,
    },
  },
  async run({ $ }) {
    let parsedUpdates;
    try {
      parsedUpdates = typeof this.updates === "string"
        ? JSON.parse(this.updates)
        : this.updates;
    } catch {
      throw new Error(
        "updates must be valid JSON. Example:"
        + " [{\"row\": 3, \"values\": {\"Status\": \"Done\"}}]",
      );
    }

    if (!Array.isArray(parsedUpdates)) {
      parsedUpdates = [
        parsedUpdates,
      ];
    }

    let headers = [];
    const needsHeaders = parsedUpdates.some(
      (u) => u.values && !Array.isArray(u.values)
        && typeof u.values === "object",
    );

    if (needsHeaders && this.hasHeaders !== false) {
      headers = await getHeaders(
        this.googleSheets,
        this.spreadsheetId,
        this.sheetName,
      );
    }

    // Validate every update and build the writes first, so a bad
    // row or key anywhere in the batch fails before anything is
    // written.
    const writes = parsedUpdates.map((update) => {
      if (!update?.row || !Number.isInteger(update.row)
        || update.row < 1) {
        throw new ConfigurationError(
          "Each update must have a `row` integer >= 1.",
        );
      }

      const { values } = update;
      const rowNum = update.row;

      if (!values || typeof values !== "object") {
        throw new ConfigurationError(
          `Update for row ${rowNum}: values must be an object`
          + " or array.",
        );
      }

      if (Array.isArray(values)) {
        if (!values.length) {
          throw new ConfigurationError(
            `Update for row ${rowNum}: values must include at least`
            + " one value.",
          );
        }
        // Positional update — overwrite the entire row
        return {
          rowNum,
          fullRow: values.map((v) => (v !== undefined && v !== null
            ? String(v)
            : "")),
        };
      }

      if (!headers.length) {
        throw new ConfigurationError(
          "Headers required to map object keys to columns."
          + " Ensure row 1 has headers.",
        );
      }

      const columns = mapRowObjectToColumns(
        headers,
        values,
        `Update for row ${rowNum}`,
      );
      if (!columns.size) {
        throw new ConfigurationError(
          `Update for row ${rowNum}: values must include at least`
          + " one column.",
        );
      }

      if (columns.size === headers.length) {
        // Every column specified — overwrite the entire row
        return {
          rowNum,
          fullRow: headers.map((_, i) => columns.get(i)),
        };
      }

      // Partial update — only specified columns.
      // updateRowCells expects column letters as keys.
      const cellUpdates = {};
      for (const [
        i,
        value,
      ] of columns) {
        cellUpdates[indexToColumnLetter(i)] = value;
      }
      return {
        rowNum,
        cellUpdates,
      };
    });

    // Quote the sheet name for A1 notation, doubling any apostrophe
    const quotedSheetName = `'${this.sheetName.replace(/'/g, "''")}'`;

    for (const {
      rowNum, fullRow, cellUpdates,
    } of writes) {
      if (fullRow) {
        await this.googleSheets.updateRow(
          this.spreadsheetId,
          quotedSheetName,
          rowNum,
          fullRow,
        );
      } else {
        await this.googleSheets.updateRowCells(
          this.spreadsheetId,
          quotedSheetName,
          rowNum,
          cellUpdates,
        );
      }
    }

    $.export(
      "$summary",
      `Updated ${writes.length} row${
        writes.length === 1
          ? ""
          : "s"} in "${this.sheetName}"`,
    );

    return {
      rowsUpdated: writes.length,
    };
  },
};
