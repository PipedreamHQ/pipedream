import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-extract-text-from-pdf",
  name: "Extract Text From PDF",
  description: "Convert a PDF file to TXT using ConvertAPI. [See the documentation](https://www.convertapi.com/pdf-to-txt).",
  from: "pdf",
  to: "txt",
});
