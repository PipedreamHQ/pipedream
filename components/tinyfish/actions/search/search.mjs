import tinyfish from "../../tinyfish.app.mjs";
import { toDomainList } from "../../common/utils.mjs";

export default {
  key: "tinyfish-search",
  name: "Search",
  description: "Search the live web with TinyFish and get ranked results with title, URL, snippet and site name."
    + " Use it to find pages or current information, and narrow results by domain, country, language, date or result type (web, news or research papers)."
    + " To read the full content of pages you find, pass their URLs to **Fetch Pages**."
    + " [See the documentation](https://docs.tinyfish.ai/tinysearch/api/search)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    tinyfish,
    query: {
      type: "string",
      label: "Query",
      description: "The search query, up to 2000 characters, e.g. `best open-source vector databases`.",
    },
    purpose: {
      type: "string",
      label: "Purpose",
      description: "Optional short statement of why you are searching, which can improve result quality, e.g. `Find a library for parsing PDF invoices in Python`.",
      optional: true,
    },
    domainType: {
      type: "string",
      label: "Result Type",
      description: "Type of results to return. One of `web` (default), `news` or `research_paper`, e.g. `news`.",
      options: [
        {
          label: "Web",
          value: "web",
        },
        {
          label: "News",
          value: "news",
        },
        {
          label: "Research Papers",
          value: "research_paper",
        },
      ],
      optional: true,
    },
    includeDomains: {
      type: "string[]",
      label: "Include Domains",
      description: "Only return results from these domains, e.g. `[\"github.com\", \"arxiv.org\"]`.",
      optional: true,
    },
    excludeDomains: {
      type: "string[]",
      label: "Exclude Domains",
      description: "Remove results from these domains, e.g. `[\"pinterest.com\", \"quora.com\"]`.",
      optional: true,
    },
    location: {
      type: "string",
      label: "Location",
      description: "Country code for geo-targeted results, e.g. `US`, `GB` or `DE`.",
      optional: true,
    },
    language: {
      type: "string",
      label: "Language",
      description: "Language code for result language, e.g. `en`, `fr` or `de`.",
      optional: true,
    },
    recencyMinutes: {
      type: "integer",
      label: "Recency (Minutes)",
      description: "Only return results from the last N minutes, from `1` to `5256000`, e.g. `1440` for the last day. Cannot be combined with After Date or Before Date. Not supported for research papers.",
      min: 1,
      max: 5256000,
      optional: true,
    },
    afterDate: {
      type: "string",
      label: "After Date",
      description: "Only return results after this date, in `YYYY-MM-DD` format, e.g. `2026-06-01`. Not supported for research papers.",
      optional: true,
    },
    beforeDate: {
      type: "string",
      label: "Before Date",
      description: "Only return results before this date, in `YYYY-MM-DD` format, e.g. `2026-06-18`. Not supported for research papers.",
      optional: true,
    },
    page: {
      type: "integer",
      label: "Page",
      description: "Results page, starting from `0`, up to `10`, e.g. `1` for the second page.",
      min: 0,
      max: 10,
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.tinyfish.search({
      $,
      params: {
        query: this.query,
        purpose: this.purpose,
        domain_type: this.domainType,
        include_domains: toDomainList(this.includeDomains),
        exclude_domains: toDomainList(this.excludeDomains),
        location: this.location,
        language: this.language,
        recency_minutes: this.recencyMinutes,
        after_date: this.afterDate,
        before_date: this.beforeDate,
        page: this.page,
      },
    });
    const count = Array.isArray(response?.results)
      ? response.results.length
      : 0;
    $.export("$summary", `Found ${count} result${count === 1
      ? ""
      : "s"} for "${this.query}"`);
    return response;
  },
};
