import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-pdf-to-powerpoint",
  name: "Convert PDF To PowerPoint",
  description: "Convert a PDF file to PowerPoint using ConvertAPI. [See the documentation](https://www.convertapi.com/pdf-to-pptx).",
  from: "pdf",
  to: "pptx",
});
