import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-pdf-to-html",
  name: "Convert PDF To HTML",
  description: "Convert a PDF file to HTML using ConvertAPI. [See the documentation](https://www.convertapi.com/pdf-to-html).",
  from: "pdf",
  to: "html",
});
