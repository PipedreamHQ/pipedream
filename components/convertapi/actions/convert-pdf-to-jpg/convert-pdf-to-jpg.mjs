import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-pdf-to-jpg",
  name: "Convert PDF To JPG",
  description: "Convert a PDF file to JPG using ConvertAPI. [See the documentation](https://www.convertapi.com/pdf-to-jpg).",
  from: "pdf",
  to: "jpg",
});
