import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-delete-pdf-pages",
  name: "Delete PDF Pages",
  description: "Remove selected pages or ranges from a PDF, and optionally drop blank pages. [See the documentation](https://www.convertapi.com/pdf-to-delete-pages).",
  from: "pdf",
  to: "delete-pages",
});
