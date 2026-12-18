import { ConfigurationError } from "@pipedream/platform";
import zumpo from "../../zumpo.app.mjs";
import { ANALYTICS_PLATFORMS } from "../../common/constants.mjs";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export default {
  key: "zumpo-get-analytics-dashboard",
  name: "Get Analytics Dashboard",
  description:
    "Fetch a cross-platform analytics dashboard including totals, follower growth, daily series, and top/recent posts. [See the documentation](https://docs.zumpo.io/api-reference)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    zumpo,
    fromDate: {
      type: "string",
      label: "From Date",
      description: "Inclusive start date in YYYY-MM-DD format (e.g. '2026-07-01').",
    },
    toDate: {
      type: "string",
      label: "To Date",
      description:
        "Inclusive end date in YYYY-MM-DD format (e.g. '2026-07-31'). Window covers at most 366 days.",
    },
    profileId: {
      propDefinition: [
        zumpo,
        "profileId",
      ],
      description: "Optional profile ID to filter by. Leave blank or use 'all' for all profiles.",
      optional: true,
    },
    platform: {
      type: "string",
      label: "Platform",
      description: "Optional platform filter (defaults to all platforms).",
      options: ANALYTICS_PLATFORMS,
      optional: true,
    },
    compare: {
      type: "string",
      label: "Compare Period",
      description: "Include comparison metrics against the immediately preceding window.",
      options: [
        "previous_period",
      ],
      optional: true,
    },
    topPosts: {
      type: "integer",
      label: "Top Posts Count",
      description: "Number of top-performing posts to return (0-25, default 5).",
      min: 0,
      max: 25,
      default: 5,
      optional: true,
    },
    recentPosts: {
      type: "integer",
      label: "Recent Posts Count",
      description: "Number of recent posts to return (0-25, default 10).",
      min: 0,
      max: 25,
      default: 10,
      optional: true,
    },
  },
  async run({ $ }) {
    const fromDate = this.fromDate?.trim() || "";
    const toDate = this.toDate?.trim() || "";

    if (!ISO_DATE_RE.test(fromDate) || !ISO_DATE_RE.test(toDate)) {
      throw new ConfigurationError(
        "From Date and To Date must both be in YYYY-MM-DD format.",
      );
    }

    const response = await this.zumpo.getAnalyticsDashboard({
      $,
      fromDate,
      toDate,
      profileId: this.profileId,
      platform: this.platform,
      compare: this.compare,
      topPosts: this.topPosts,
      recentPosts: this.recentPosts,
    });

    $.export(
      "$summary",
      `Retrieved analytics dashboard for ${fromDate} to ${toDate}`,
    );

    return response;
  },
};
