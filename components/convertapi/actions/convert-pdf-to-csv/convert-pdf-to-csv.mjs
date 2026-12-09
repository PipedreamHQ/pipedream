import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-pdf-to-csv",
  name: "Convert PDF To CSV",
  description: "Convert a PDF file to CSV using ConvertAPI. [See the documentation](https://www.convertapi.com/pdf-to-csv).",
  from: "pdf",
  to: "csv",
});
