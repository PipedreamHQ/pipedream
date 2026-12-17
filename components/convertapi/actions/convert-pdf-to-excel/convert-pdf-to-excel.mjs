import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-pdf-to-excel",
  name: "Convert PDF To Excel",
  description: "Convert a PDF file to XLSX using ConvertAPI. [See the documentation](https://www.convertapi.com/pdf-to-xlsx).",
  from: "pdf",
  to: "xlsx",
});
