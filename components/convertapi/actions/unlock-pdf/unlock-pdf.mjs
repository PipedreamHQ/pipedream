import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-unlock-pdf",
  name: "Unlock PDF",
  description: "Remove password protection and restrictions from a secured PDF. [See the documentation](https://www.convertapi.com/pdf-to-unprotect).",
  from: "pdf",
  to: "unprotect",
});
