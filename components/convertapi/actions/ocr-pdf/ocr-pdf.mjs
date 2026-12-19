import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-ocr-pdf",
  name: "OCR PDF",
  description: "Make a scanned PDF searchable by adding a recognized text layer, or extract its text. [See the documentation](https://www.convertapi.com/pdf-to-ocr).",
  from: "pdf",
  to: "ocr",
});
