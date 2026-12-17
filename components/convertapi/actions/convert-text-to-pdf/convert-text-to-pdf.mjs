import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-text-to-pdf",
  name: "Convert Text To PDF",
  description: "Convert a text file to PDF using ConvertAPI. [See the documentation](https://www.convertapi.com/txt-to-pdf).",
  from: "txt",
  to: "pdf",
});
