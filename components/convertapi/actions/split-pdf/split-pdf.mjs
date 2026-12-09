import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-split-pdf",
  name: "Split PDF",
  description: "Split a PDF into individual pages or custom page ranges. [See the documentation](https://www.convertapi.com/pdf-to-split).",
  from: "pdf",
  to: "split",
});
