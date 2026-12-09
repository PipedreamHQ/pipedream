import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-protect-pdf",
  name: "Protect PDF",
  description: "Encrypt a PDF with a password and set permissions such as printing, copying, and editing. [See the documentation](https://www.convertapi.com/pdf-to-protect).",
  from: "pdf",
  to: "protect",
});
