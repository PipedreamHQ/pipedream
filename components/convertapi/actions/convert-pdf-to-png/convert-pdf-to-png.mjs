import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-pdf-to-png",
  name: "Convert PDF To PNG",
  description: "Convert a PDF file to PNG using ConvertAPI. [See the documentation](https://www.convertapi.com/pdf-to-png).",
  from: "pdf",
  to: "png",
});
