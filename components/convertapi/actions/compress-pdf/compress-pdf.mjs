import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-compress-pdf",
  name: "Compress PDF",
  description: "Reduce the file size of a PDF by optimizing images, fonts, and document structure. [See the documentation](https://www.convertapi.com/pdf-to-compress).",
  from: "pdf",
  to: "compress",
});
