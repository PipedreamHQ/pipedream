import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-excel-to-csv",
  name: "Convert Excel To CSV",
  description: "Convert an Excel spreadsheet to CSV using ConvertAPI. [See the documentation](https://www.convertapi.com/xlsx-to-csv).",
  from: "xlsx",
  to: "csv",
});
