import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-webp-to-png",
  name: "Convert WebP To PNG",
  description: "Convert a WebP image to PNG using ConvertAPI. [See the documentation](https://www.convertapi.com/webp-to-png).",
  from: "webp",
  to: "png",
});
