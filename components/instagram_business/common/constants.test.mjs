// Unit tests for the Instagram for Business insight metric lists. Run from the
// repository root:
// node --test components/instagram_business/common/constants.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import constants from "./constants.mjs";

// Metrics Meta removed from the Instagram Platform insights API. See
// https://github.com/PipedreamHQ/pipedream/issues/22579 and the Graph API
// changelogs for v18.0, v21.0 and v22.0.
const REMOVED_USER_METRICS = [
  "audience_city",
  "audience_country",
  "audience_gender_age",
  "audience_locale",
  "email_contacts",
  "get_directions_clicks",
  "impressions",
  "phone_call_clicks",
  "profile_views",
  "text_message_clicks",
  "website_clicks",
];

const REMOVED_MEDIA_METRICS = [
  "carousel_album_engagement",
  "carousel_album_impressions",
  "carousel_album_reach",
  "carousel_album_saved",
  "carousel_album_video_views",
  "engagement",
  "exits",
  "impressions",
  "plays",
  "taps_forward",
  "taps_back",
  "video_views",
];

test("user insight metrics only contain metrics supported by the current Graph API", () => {
  for (const metric of REMOVED_USER_METRICS) {
    assert.equal(
      constants.USER_INSIGHT_METRICS.includes(metric),
      false,
      `user insight metric "${metric}" was removed by Meta and must not be offered`,
    );
  }
  for (const metric of [
    "follower_count",
    "online_followers",
    "reach",
  ]) {
    assert.equal(
      constants.USER_INSIGHT_METRICS.includes(metric),
      true,
      `user insight metric "${metric}" should still be offered`,
    );
  }
});

test("every user insight metric is compatible with at least one period", () => {
  const metricsWithPeriod = new Set(
    Object.values(constants.USER_INSIGHT_PERIODS).flat(),
  );
  for (const metric of constants.USER_INSIGHT_METRICS) {
    assert.equal(
      metricsWithPeriod.has(metric),
      true,
      `user insight metric "${metric}" has no compatible period`,
    );
  }
});

test("user insight periods only reference known metrics", () => {
  for (const period of Object.keys(constants.USER_INSIGHT_PERIODS)) {
    for (const metric of constants.USER_INSIGHT_PERIODS[period]) {
      assert.equal(
        constants.USER_INSIGHT_METRICS.includes(metric),
        true,
        `period "${period}" references unknown metric "${metric}"`,
      );
    }
  }
});

test("media insight metrics only contain metrics supported by the current Graph API", () => {
  for (const mediaType of Object.keys(constants.MEDIA_INSIGHT_METRICS)) {
    for (const metric of REMOVED_MEDIA_METRICS) {
      assert.equal(
        constants.MEDIA_INSIGHT_METRICS[mediaType].includes(metric),
        false,
        `${mediaType} insight metric "${metric}" was removed by Meta and must not be offered`,
      );
    }
  }
});

test("media insight metrics match what Meta supports per media product type", () => {
  const feedMetrics = [
    "comments",
    "likes",
    "reach",
    "saved",
    "shares",
    "total_interactions",
    "views",
  ];
  for (const mediaType of [
    "CAROUSEL_ALBUM",
    "IMAGE",
    "VIDEO",
    "REELS",
  ]) {
    assert.deepEqual(
      constants.MEDIA_INSIGHT_METRICS[mediaType].slice().sort(),
      feedMetrics.slice().sort(),
      `${mediaType} insights should offer the feed/reels metric set`,
    );
  }
  // Stories do not support likes, comments or saved.
  const storyMetrics = constants.MEDIA_INSIGHT_METRICS.STORY;
  for (const metric of [
    "likes",
    "comments",
    "saved",
  ]) {
    assert.equal(
      storyMetrics.includes(metric),
      false,
      `story insight metric "${metric}" is not supported by Meta`,
    );
  }
  for (const metric of [
    "navigation",
    "reach",
    "replies",
    "views",
  ]) {
    assert.equal(
      storyMetrics.includes(metric),
      true,
      `story insight metric "${metric}" should be offered`,
    );
  }
});
