import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-merge-pdf",
  name: "Merge PDF Files",
  description: "Combine multiple PDF files into a single PDF document. [See the documentation](https://www.convertapi.com/pdf-to-merge).",
  from: "pdf",
  to: "merge",
});
