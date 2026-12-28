import { axios } from "@pipedream/platform";
import {
  BASE_URL,
  MAX_ACTION_RESULTS,
  MAX_POLL_ROWS,
  MAX_SEARCH_LIMIT,
} from "./constants.mjs";
import { buildSearchParams } from "./utils.mjs";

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

export async function fetchGrants(
  $,
  params = {},
  maxResults = MAX_ACTION_RESULTS,
  maxPages = maxResults,
) {
  const requested = Number(maxResults) || MAX_ACTION_RESULTS;
  const target = Math.min(Math.max(1, requested), MAX_POLL_ROWS);
  const items = [];
  let total = 0;
  let offset = Number(params.offset) || 0;

  for (let i = 0; i < maxPages && items.length < target; i++) {
    const limit = Math.min(MAX_SEARCH_LIMIT, target - items.length);
    const response = await makeRequest($, "/api/grants", {
      params: buildSearchParams({
        ...params,
        limit,
        offset,
      }),
    });
    const page = response?.items;
    total = Number(response?.total ?? NaN);
    if (!Array.isArray(page) || page.length > limit || !Number.isSafeInteger(total) || total < 0
      || (!page.length && offset < total)) {
      throw new Error("GrantPulse returned an incomplete grant page");
    }
    items.push(...page);
    offset += page.length;
    if (offset >= total) {
      break;
    }
  }

  return {
    items: items.slice(0, target),
    total,
  };
}

export async function fetchGrantDetails($, identifier) {
  const clean = String(identifier || "").trim();
  if (!clean) {
    throw new Error("A grant ID or opportunity number is required");
  }
  const response = await axios($, {
    baseURL: BASE_URL,
    method: "POST",
    url: "/mcp",
    headers: {
      "Accept": "application/json, text/event-stream",
      "Content-Type": "application/json",
    },
    data: {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        name: "get_grant_details",
        arguments: {
          identifier: clean,
        },
      },
    },
  });
  const result = response?.result;
  if (!result || result.isError) {
    const message = result?.structuredContent?.error
      || result?.content?.[0]?.text
      || response?.error?.message
      || `GrantPulse returned no grant for "${clean}"`;
    throw new Error(String(message));
  }
  if (result.structuredContent) {
    return result.structuredContent;
  }
  const text = result.content?.[0]?.text || "";
  try {
    return JSON.parse(text);
  } catch {
    return {
      text,
    };
  }
}
