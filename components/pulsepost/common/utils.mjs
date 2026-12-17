import { ConfigurationError } from "@pipedream/platform";
import constants from "./constants.mjs";

function parseList(value) {
  if (value === undefined || value === null || value === "") {
    return [];
  }
  const list = Array.isArray(value)
    ? value
    : [
      value,
    ];
  return list.map((item) => String(item).trim()).filter(Boolean);
}

function parseObject(value, label) {
  if (value === undefined || value === null || value === "") {
    return {};
  }
  let parsed = value;
  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch (e) {
      throw new ConfigurationError(`${label} must be valid JSON`);
    }
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new ConfigurationError(`${label} must be a JSON object`);
  }
  return parsed;
}

function normalizePost(post) {
  const state = String(post.state || post.status || "");
  return {
    id: post.id,
    content: post.content ?? post.body ?? "",
    publish_date: post.publishDate || post.scheduledAt || null,
    state: constants.STATE_ALIASES[state] || state,
    release_url: post.releaseURL || null,
    group: post.group || null,
    channel_id: post.integration?.id || post.channelId || null,
    channel_name: post.integration?.name || null,
    channel_provider: post.integration?.providerIdentifier
      || post.integration?.provider
      || null,
  };
}

export default {
  parseList,
  parseObject,
  normalizePost,
};
