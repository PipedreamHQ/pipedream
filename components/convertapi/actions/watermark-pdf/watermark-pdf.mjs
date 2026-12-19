import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-watermark-pdf",
  name: "Add Text Watermark To PDF",
  description: "Stamp a text watermark onto the pages of a PDF, with control over style, size, color, and opacity. [See the documentation](https://www.convertapi.com/pdf-to-text-watermark).",
  from: "pdf",
  to: "text-watermark",
});
