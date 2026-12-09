import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-word-to-pdf",
  name: "Convert Word To PDF",
  description: "Convert a Word document to PDF using ConvertAPI. [See the documentation](https://www.convertapi.com/docx-to-pdf).",
  from: "docx",
  to: "pdf",
});
