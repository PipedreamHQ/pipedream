import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-pdf-to-word",
  name: "Convert PDF To Word",
  description: "Convert a PDF file to DOCX using ConvertAPI. [See the documentation](https://www.convertapi.com/pdf-to-docx).",
  from: "pdf",
  to: "docx",
});
