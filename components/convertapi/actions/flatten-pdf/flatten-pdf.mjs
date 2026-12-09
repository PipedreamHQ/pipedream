import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-flatten-pdf",
  name: "Flatten PDF",
  description: "Flatten form fields and annotations into the page content to make a PDF read-only. [See the documentation](https://www.convertapi.com/pdf-to-flatten).",
  from: "pdf",
  to: "flatten",
});
