import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-powerpoint-to-pdf",
  name: "Convert PowerPoint To PDF",
  description: "Convert a PowerPoint presentation to PDF using ConvertAPI. [See the documentation](https://www.convertapi.com/pptx-to-pdf).",
  from: "pptx",
  to: "pdf",
});
