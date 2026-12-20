import { ConfigurationError } from "@pipedream/platform";
import axios from "axios";

interface WatchItem {
  id: string;
  title: string;
  date_published: string;
  tags?: string[];
  _tensorust: {
    seq: number;
    item_id: string;
  };
}

interface WatchFeed {
  _tensorust: {
    watch_id: string;
    product: string;
    cursor: number;
    stale: boolean;
    truncated: boolean;
    cap_reached: boolean;
  };
  items: WatchItem[];
}

export interface WatchCheckpoint {
  subscription: string;
  cursor: number;
}

// Only resolve explicit public watch pages. Other URLs use the ordinary feed parser.
export function resolveWatch(value: string) {
  let page: URL;
  try {
    page = new URL(value);
  } catch {
    return;
  }
  if (page.origin !== "https://tools.tensorust.com" || page.pathname !== "/research-watches") {
    return;
  }
  const query = page.searchParams;
  const id = query.get("id");
  if (!id || !/^(?:us-software-jobs|nasa-posts|w-[a-f0-9]{32})$/.test(id)
    || page.username || page.password || page.hash) {
    throw new ConfigurationError("Paste a public Tensorust watch page without credentials.");
  }
  for (const key of query.keys()) {
    if (!/^(?:id|kind|min_interactions|channel)$/.test(key) || query.getAll(key).length > 1) {
      throw new ConfigurationError("Use the link from Share this page on the public watch.");
    }
  }
  const kind = query.get("kind") ?? "all";
  const minimum = query.get("min_interactions") ?? "0";
  if (!/^(?:all|new|updated)$/.test(kind) || !/^\d{1,10}$/.test(minimum) || Number(minimum) > 1e9) {
    throw new ConfigurationError("Choose a valid change type and interaction threshold.");
  }
  const url = new URL(`/watches/${id}?format=jsonfeed`, page.origin);
  for (const key of [
    "kind",
    "min_interactions",
  ]) {
    const filter = query.get(key);
    if (filter !== null) url.searchParams.set(key, filter);
  }
  return {
    id,
    url,
  };
}

export async function readWatch(
  watch: NonNullable<ReturnType<typeof resolveWatch>>,
  after?: number,
) {
  const url = new URL(watch.url.href);
  if (after !== undefined) url.searchParams.set("after", String(after));
  const { data } = await axios.get<WatchFeed>(url.href, {
    headers: {
      Accept: "application/feed+json",
      DNT: "1",
    },
    maxContentLength: 4 * 1024 * 1024,
    maxRedirects: 0,
    timeout: 30000,
  });
  const state = data?._tensorust;
  if (state?.watch_id !== watch.id || !Number.isSafeInteger(state.cursor) || state.cursor < 0
    || typeof state.stale !== "boolean" || typeof state.truncated !== "boolean"
    || !Array.isArray(data.items)) {
    throw new Error("Invalid watch response. Keeping the previous checkpoint.");
  }
  if (state.stale) {
    throw new Error("The watch is stale. The next poll will retry from the same checkpoint.");
  }
  if (state.truncated) {
    console.warn("Gap in retained watch history. Resuming from the available window.");
  }
  const items = data.items.filter((item) => !item.tags?.includes("Baseline")).map((item) => {
    if (!item.id || !Number.isSafeInteger(item._tensorust?.seq)
      || item._tensorust.seq > state.cursor || !Number.isFinite(Date.parse(item.date_published))) {
      throw new Error("Invalid watch item. Keeping the previous checkpoint.");
    }
    return {
      ...item,
      _tensorust: {
        ...item._tensorust,
        watch_id: state.watch_id,
        product: state.product,
        truncated: state.truncated,
        cap_reached: state.cap_reached,
      },
    };
  });
  return {
    items,
    cursor: state.cursor,
  };
}
