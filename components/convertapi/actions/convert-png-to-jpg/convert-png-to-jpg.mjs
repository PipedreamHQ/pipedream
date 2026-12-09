import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-png-to-jpg",
  name: "Convert PNG To JPG",
  description: "Convert a PNG image to JPG using ConvertAPI. [See the documentation](https://www.convertapi.com/png-to-jpg).",
  from: "png",
  to: "jpg",
});
