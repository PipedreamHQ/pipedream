import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-rotate-pdf",
  name: "Rotate PDF",
  description: "Rotate the pages of a PDF by a fixed angle, or auto-correct the orientation of scanned pages. [See the documentation](https://www.convertapi.com/pdf-to-rotate).",
  from: "pdf",
  to: "rotate",
});
