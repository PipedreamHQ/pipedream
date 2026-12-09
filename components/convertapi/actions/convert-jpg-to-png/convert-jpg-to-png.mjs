import { convertAction } from "../../common/dynamic-action.mjs";

export default convertAction({
  key: "convertapi-convert-jpg-to-png",
  name: "Convert JPG To PNG",
  description: "Convert a JPG image to PNG using ConvertAPI. [See the documentation](https://www.convertapi.com/jpg-to-png).",
  from: "jpg",
  to: "png",
});
