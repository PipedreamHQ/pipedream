import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-image-watermark-pdf",
  name: "Add Image Watermark To PDF",
  description: "Stamp an image (PNG, JPG, or TIFF) as a watermark onto the pages of a PDF. [See the documentation](https://www.convertapi.com/pdf-to-image-watermark).",
  from: "pdf",
  to: "image-watermark",
});
