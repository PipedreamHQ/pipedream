import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-epub-to-pdf",
  name: "Convert EPUB To PDF",
  description: "Convert an EPUB eBook to PDF using ConvertAPI. [See the documentation](https://www.convertapi.com/epub-to-pdf).",
  from: "epub",
  to: "pdf",
});
