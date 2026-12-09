import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-pdf-to-tiff",
  name: "Convert PDF To TIFF",
  description: "Convert a PDF file to TIFF using ConvertAPI. [See the documentation](https://www.convertapi.com/pdf-to-tiff).",
  from: "pdf",
  to: "tiff",
});
