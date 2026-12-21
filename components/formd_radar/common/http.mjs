import { axios } from "@pipedream/platform";
import { BASE_URL } from "./constants.mjs";

export function makeRequest($, path, opts = {}) {
  return axios($, {
    baseURL: BASE_URL,
    headers: {
      Accept: "application/json",
    },
    ...opts,
    url: path,
  });
}
