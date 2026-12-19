import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-csv-to-excel",
  name: "Convert CSV To Excel",
  description: "Convert a delimited CSV file to an Excel XLSX workbook. [See the documentation](https://www.convertapi.com/csv-to-xlsx).",
  from: "csv",
  to: "xlsx",
});
