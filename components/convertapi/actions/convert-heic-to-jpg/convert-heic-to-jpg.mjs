import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-heic-to-jpg",
  name: "Convert HEIC To JPG",
  description: "Convert a HEIC image to JPG using ConvertAPI. [See the documentation](https://www.convertapi.com/heic-to-jpg).",
  from: "heic",
  to: "jpg",
});
