import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-html-to-pdf",
  name: "Convert HTML To PDF",
  description: "Convert an HTML file to PDF using ConvertAPI. [See the documentation](https://www.convertapi.com/html-to-pdf).",
  from: "html",
  to: "pdf",
});
