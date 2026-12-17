/**
 * The request body for a new video. It always stops at the plan (`auto_generate: false`),
 * so creating a video spends nothing: **Generate Video** spends, after the price check.
 */
function videoBody({
  brief, inputKind, mediaType, aspect, seconds, language, quality,
}, { dryRun = false } = {}) {
  return {
    brief,
    input_kind: inputKind,
    options: {
      media_type: mediaType,
      aspect,
      seconds,
      language,
      quality,
    },
    auto_generate: false,
    dry_run: dryRun || undefined,
  };
}

/**
 * Whether a quote may be spent under a limit in US dollars. An unknown price is never
 * treated as free, and a balance that does not cover the price stops before Zebracat is
 * asked to spend.
 */
function checkPrice(quote, maxUsd) {
  if (!quote) {
    return {
      ok: false,
      reason: "Zebracat has no price for this plan yet.",
    };
  }
  const cents = quote.usd === null || quote.usd === undefined
    ? NaN
    : Math.round(Number(quote.usd) * 100);
  if (!Number.isFinite(cents) || (cents === 0 && Number(quote.credits ?? 0) > 0)) {
    return {
      ok: false,
      reason: "The dollar price is unknown, so it cannot be checked against your limit.",
    };
  }
  if (!quote.sufficient) {
    return {
      ok: false,
      reason: `Your API balance does not cover $${quote.usd}. Top it up at https://studio.zebracat.ai/developers.`,
    };
  }
  // The limit rounds down, so a limit of $2.999 never lets a $3.00 video through.
  if (cents > Math.floor(maxUsd * 100 + 1e-9)) {
    return {
      ok: false,
      reason: `The price, $${quote.usd}, is over your limit of $${maxUsd.toFixed(2)}.`,
    };
  }
  return {
    ok: true,
  };
}

export default {
  videoBody,
  checkPrice,
};
