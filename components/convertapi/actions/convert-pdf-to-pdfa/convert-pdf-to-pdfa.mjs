import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-pdf-to-pdfa",
  name: "Convert PDF To PDF/A",
  description: "Convert a PDF to the PDF/A format for long-term archiving. [See the documentation](https://www.convertapi.com/pdf-to-pdfa).",
  from: "pdf",
  to: "pdfa",
});
