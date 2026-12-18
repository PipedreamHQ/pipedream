import googleSheets from "../../google_sheets.app.mjs";
import { getHeaders } from "../../common/ai-utils.mjs";
import { SHEET_TYPE } from "../../common/constants.mjs";

export default {
  key: "google_sheets-get-spreadsheet-info",
  name: "Get Spreadsheet Info",
  description:
    "Get the structure of a Google Spreadsheet — worksheet"
    + " names, column headers (first row of each sheet), and"
    + " row counts."
    + " **Call this first** before reading or writing data, so"
    + " you know the worksheet names and column headers."
    + " The column headers are used as keys when writing data"
    + " with **Add Rows** or **Update Rows**."
    + " Worksheets with `readable: false` (e.g. chart sheets) have"
    + " no cell data and can't be read or written; skip them."
    + " The spreadsheet ID is the long string in the Google"
    + " Sheets URL:"
    + " `https://docs.google.com/spreadsheets/d/{spreadsheetId}"
    + "/edit`."
    + " [See the documentation](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/get)",
  version: "0.1.0",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    googleSheets,
    spreadsheetId: {
      type: "string",
      label: "Spreadsheet ID",
      description:
        "The spreadsheet ID from the Google Sheets URL.",
    },
  },
  async run({ $ }) {
    const spreadsheet = await this.googleSheets.getSpreadsheet(
      this.spreadsheetId,
      [
        "spreadsheetId",
        "properties.title",
        "sheets.properties",
      ],
    );

    const sheets = spreadsheet.sheets || [];
    const results = [];

    for (const sheet of sheets) {
      const name = sheet.properties?.title;
      const sheetId = sheet.properties?.sheetId;
      const rowCount = sheet.properties?.gridProperties?.rowCount;
      const sheetType = sheet.properties?.sheetType;

      if (sheetType === SHEET_TYPE.OBJECT) {
        results.push({
          sheetName: name,
          sheetId,
          sheetType,
          readable: false,
          headers: [],
        });
        continue;
      }

      let headers = [];
      let error;
      try {
        headers = await getHeaders(
          this.googleSheets,
          this.spreadsheetId,
          name,
        );
      } catch (err) {
        if (err?.response?.status !== 400) {
          throw err;
        }
        error = err.response.data?.error?.message || err.message;
      }

      results.push({
        sheetName: name,
        sheetId,
        sheetType,
        readable: !error,
        rowCount,
        headers,
        ...(error && {
          error,
        }),
      });
    }

    const title = spreadsheet.properties?.title || this.spreadsheetId;

    $.export(
      "$summary",
      `Spreadsheet "${title}": ${results.length} worksheet${
        results.length === 1
          ? ""
          : "s"}`,
    );

    return {
      spreadsheetId: this.spreadsheetId,
      title,
      worksheets: results,
    };
  },
};
