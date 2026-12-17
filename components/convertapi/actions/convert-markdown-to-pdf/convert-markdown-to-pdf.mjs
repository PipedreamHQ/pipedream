import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-markdown-to-pdf",
  name: "Convert Markdown To PDF",
  description: "Convert a Markdown file to PDF using ConvertAPI. [See the documentation](https://www.convertapi.com/md-to-pdf).",
  from: "md",
  to: "pdf",
});
