import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-excel-to-pdf",
  name: "Convert Excel To PDF",
  description: "Convert an Excel spreadsheet to PDF using ConvertAPI. [See the documentation](https://www.convertapi.com/xlsx-to-pdf).",
  from: "xlsx",
  to: "pdf",
});
