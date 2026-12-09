import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-image-to-pdf",
  name: "Convert Image To PDF",
  description: "Convert a JPG image to PDF using ConvertAPI. [See the documentation](https://www.convertapi.com/jpg-to-pdf).",
  from: "jpg",
  to: "pdf",
});
