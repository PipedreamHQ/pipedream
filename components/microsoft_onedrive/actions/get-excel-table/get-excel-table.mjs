// # Scopes (INTC-482). App-level scope data is in components/microsoft_onedrive/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /me/drive/items/{itemId}/workbook/tables/{tableName}/range
//       requires: [[Files.Read]]
//   option_props: [excelFileId, tableName]
//   requires: [[Files.Read]]
//   confidence: verified
//   notes: The table-range docs list Files.ReadWrite as least privileged with "Not available" for higher, but the call (a read) succeeded on a clean business connection holding only Files.Read, and on one holding only Files.ReadWrite. Tested on a header-only table added with workbook/tables/add to a copy of one of the account's workbooks; the copies were deleted afterwards. The sharepoint mapping found Sites.Read.All enough for the same call.
//   docs:
//     - https://learn.microsoft.com/en-us/graph/api/table-range
//     - https://learn.microsoft.com/en-us/graph/api/workbook-list-tables

import onedrive from "../../microsoft_onedrive.app.mjs";

export default {
  name: "Get Table",
  description: "Retrieve a table from an Excel spreadsheet stored in OneDrive [See the documentation](https://learn.microsoft.com/en-us/graph/api/table-range?view=graph-rest-1.0&tabs=http)",
  key: "microsoft_onedrive-get-excel-table",
  version: "0.0.7",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    onedrive,
    alert: {
      type: "alert",
      alertType: "info",
      content: `Note: The table must exist within the Excel spreadsheet.
        \nSee Microsoft's documentation on how to [Create and Format a Table](https://support.microsoft.com/en-us/office/create-and-format-tables-e81aa349-b006-4f8a-9806-5af9df0ac664)
      `,
    },
    itemId: {
      propDefinition: [
        onedrive,
        "excelFileId",
      ],
    },
    tableName: {
      propDefinition: [
        onedrive,
        "tableName",
        (c) => ({
          itemId: c.itemId,
        }),
      ],
    },
    removeHeaders: {
      type: "boolean",
      label: "Remove headers?",
      optional: true,
      description: "By default, The headers are included as the first row.",
      default: false,
    },
    numberOfRows: {
      type: "integer",
      optional: true,
      default: 0,
      min: 0,
      label: "Number of rows to return",
      description: "Leave blank to return all rows.",
    },
  },
  async run({ $ }) {
    const range = await this.onedrive.getExcelTable({
      $,
      itemId: this.itemId,
      tableName: this.tableName,
    });

    const response = this.removeHeaders
      ? this.numberOfRows <= 0
        ? range.text.slice(1)
        : range.text.slice(1, this.numberOfRows + 1)
      : this.numberOfRows <= 0
        ? range.text
        : range.text.slice(0, this.numberOfRows + 1);

    $.export("$summary", "Successfully retrieved excel table.");

    return response;
  },
};
