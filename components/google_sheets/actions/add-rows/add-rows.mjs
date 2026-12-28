import googleSheets from "../../google_sheets.app.mjs";
import {
  getHeaders, parseRowInput,
} from "../../common/ai-utils.mjs";

export default {
  key: "google_sheets-add-rows",
  name: "Add Rows",
  description:
    "Append one or more rows to a Google Sheets worksheet."
    + " Pass rows as a JSON array."
    + " **Preferred format:** array of objects with column header"
    + " keys (e.g., `[{\"Name\": \"Alice\", \"Email\":"
    + " \"alice@example.com\"}]`)."
    + " Use **Get Spreadsheet Info** first to discover the"
    + " column header names. Keys are matched to headers"
    + " case-insensitively (an exact match wins). If any key"
    + " matches no header, the action fails with the list of"
    + " available headers and no rows are written."
    + " Alternatively, pass rows as arrays of positional values"
    + " matching column order."
    + " New rows are appended after the last row with data."
    + " [See the documentation](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/append)",
  version: "1.0.0",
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
    rows: {
      type: "string",
      label: "Rows",
      description:
        "JSON array of rows to append. Each row can be an object"
        + " with column header keys or an array of positional"
        + " values. Object keys must match column headers"
        + " (case-insensitive); an unknown key fails the whole"
        + " batch."
        + " Example (objects): `[{\"Name\": \"Alice\", \"Email\":"
        + " \"alice@example.com\"}, {\"Name\": \"Bob\","
        + " \"Email\": \"bob@example.com\"}]`."
        + " Example (arrays): `[[\"Alice\","
        + " \"alice@example.com\"], [\"Bob\","
        + " \"bob@example.com\"]]`.",
    },
    hasHeaders: {
      type: "boolean",
      label: "Has Headers",
      description:
        "Whether row 1 contains column headers. Required when"
        + " passing rows as objects. Default: `true`.",
      optional: true,
      default: true,
    },
  },
  async run({ $ }) {
    let parsedRows;
    try {
      parsedRows = typeof this.rows === "string"
        ? JSON.parse(this.rows)
        : this.rows;
    } catch {
      throw new Error(
        "rows must be valid JSON. Example: [{\"Name\": \"Alice\"}]",
      );
    }

    if (!Array.isArray(parsedRows)) {
      parsedRows = [
        parsedRows,
      ];
    }

    let rowArrays;
    const needsHeaderMapping = parsedRows.some(
      (r) => !Array.isArray(r) && typeof r === "object",
    );

    if (needsHeaderMapping && this.hasHeaders !== false) {
      const headers = await getHeaders(
        this.googleSheets,
        this.spreadsheetId,
        this.sheetName,
      );
      if (!headers.length) {
        throw new Error(
          "No headers found in row 1. Either add headers or pass"
          + " rows as arrays.",
        );
      }
      // Map every row before writing, so one bad key fails the
      // whole batch instead of leaving earlier rows appended.
      rowArrays = parsedRows.map((row, i) => parseRowInput(
        headers,
        row,
        parsedRows.length > 1
          ? `Row ${i + 1} of ${parsedRows.length}`
          : undefined,
      ));
    } else {
      const hasObjects = parsedRows.some(
        (r) => !Array.isArray(r) && typeof r === "object",
      );
      if (hasObjects) {
        throw new Error(
          "Cannot use object rows without headers. Either set"
          + " hasHeaders: true or pass rows as arrays.",
        );
      }
      rowArrays = parsedRows.map((row) => (
        Array.isArray(row)
          ? row
          : [
            row,
          ]
      ));
    }

    await this.googleSheets.addRowsToSheet({
      $,
      spreadsheetId: this.spreadsheetId,
      range: `'${this.sheetName}'`,
      rows: rowArrays,
      params: {
        valueInputOption: "USER_ENTERED",
        insertDataOption: "INSERT_ROWS",
      },
    });

    $.export(
      "$summary",
      `Appended ${rowArrays.length} row${
        rowArrays.length === 1
          ? ""
          : "s"} to "${this.sheetName}"`,
    );

    return {
      rowsAdded: rowArrays.length,
    };
  },
};
