const VEO_ID_PATTERN = /^veo-(\d+(?:\.\d+)*)(-fast)?-generate-(\d+|preview)$/;

function parseVeoModel(id) {
  const match = VEO_ID_PATTERN.exec(id || "");
  if (!match) {
    return null;
  }
  const [
    , version,
    fast,
    suffix,
  ] = match;
  return {
    version: version.split(".").map(Number),
    fast: Boolean(fast),
    ga: suffix !== "preview",
  };
}

function compareVersions(a, b) {
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) {
    const diff = (b[i] ?? 0) - (a[i] ?? 0);
    if (diff) {
      return diff;
    }
  }
  return 0;
}

/**
 * Sorts Veo model ids newest first: version descending, GA before preview,
 * standard before fast. Ids that aren't Veo models are dropped.
 */
function sortVideoModels(ids) {
  return ids
    .map((id) => ({
      id,
      info: parseVeoModel(id),
    }))
    .filter(({ info }) => info)
    .sort((a, b) => compareVersions(a.info.version, b.info.version)
      || Number(b.info.ga) - Number(a.info.ga)
      || Number(a.info.fast) - Number(b.info.fast))
    .map(({ id }) => id);
}

/**
 * Picks the newest standard GA model from ids already sorted by sortVideoModels,
 * else the first standard one.
 */
function pickLatestVideoModel(sortedIds) {
  const standard = sortedIds.filter((id) => !parseVeoModel(id).fast);
  return standard.find((id) => parseVeoModel(id).ga) ?? standard[0];
}

/**
 * Veo 3 and newer always enhance the prompt and reject enhancePrompt=false,
 * so the parameter is only sent for older models.
 */
function enhancePromptParam(model, enhancePrompt) {
  const info = parseVeoModel(model);
  return info && info.version[0] >= 3
    ? undefined
    : enhancePrompt;
}

export default {
  enhancePromptParam,
  parseVeoModel,
  sortVideoModels,
  pickLatestVideoModel,
};
