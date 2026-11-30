import { axios } from "@pipedream/platform";
import constants from "./common/constants.mjs";
import utils from "./common/utils.mjs";

const truncate = (text = "", length = 60) => {
  const str = String(text ?? "").replace(/\s+/g, " ")
    .trim();
  return str.length > length
    ? `${str.slice(0, length - 3)}...`
    : str;
};

export default {
  type: "app",
  app: "taplio",
  propDefinitions: {
    draftId: {
      type: "string",
      label: "Draft ID",
      description: "The ID of a Taplio post draft",
      async options({ prevContext }) {
        return this.getOptionsPage({
          prevContext,
          fn: this.listPostDrafts,
          mapper: ({
            id, content,
          }) => ({
            label: truncate(content) || id,
            value: id,
          }),
        });
      },
    },
    scheduledPostId: {
      type: "string",
      label: "Scheduled Post ID",
      description: "The ID of a post in the Taplio queue",
      async options({ prevContext }) {
        return this.getOptionsPage({
          prevContext,
          fn: this.listPosts,
          params: {
            status: "scheduled",
          },
          mapper: ({
            id, content, scheduled_for: scheduledFor,
          }) => ({
            label: `${scheduledFor
              ? `${scheduledFor.slice(0, 16).replace("T", " ")} UTC: `
              : ""}${truncate(content)}`,
            value: id,
          }),
        });
      },
    },
    commentDraftId: {
      type: "string",
      label: "Comment Draft ID",
      description: "The ID of a Taplio comment draft",
      async options({ prevContext }) {
        return this.getOptionsPage({
          prevContext,
          fn: this.listCommentDrafts,
          mapper: ({
            id, content, status,
          }) => ({
            label: `[${status}] ${truncate(content)}`,
            value: id,
          }),
        });
      },
    },
    content: {
      type: "string",
      label: "Post Text",
      description: "The text of the post, up to 3,000 characters",
    },
    mediaUrl: {
      type: "string",
      label: "Media URL",
      description: "A public URL of an image, video, GIF or PDF to attach to the draft",
    },
    documentTitle: {
      type: "string",
      label: "Document Title",
      description: "The title LinkedIn shows for an attached PDF. Defaults to the file name.",
      optional: true,
    },
    postUrn: {
      type: "string",
      label: "Post URN",
      description: "The LinkedIn post URN, such as `urn:li:activity:7361375991576829952`",
    },
    username: {
      type: "string",
      label: "LinkedIn Profile",
      description: "The profile URL (`linkedin.com/in/...`) or the username at the end of it, such as `jane-doe`",
    },
    feed: {
      type: "string",
      label: "Curated Feed",
      description: "The curated influencer feed to read. Only used when **Source** is a curated feed. Defaults to `LinkedIn Growth`.",
      optional: true,
      async options() {
        const { data = [] } = await this.listCuratedFeeds();
        return data.map(({
          id, name,
        }) => ({
          label: name,
          value: id,
        }));
      },
    },
    limit: {
      type: "integer",
      label: "Max Results",
      description: "The maximum number of results to return",
      optional: true,
      min: 1,
      max: 50,
      default: constants.DEFAULT_LIMIT,
    },
  },
  methods: {
    _baseUrl() {
      return constants.BASE_URL;
    },
    _headers(headers = {}) {
      return {
        "Authorization": `Bearer ${this.$auth.api_key}`,
        "X-Taplio-Source": "pipedream",
        "Accept": "application/json",
        ...headers,
      };
    },
    _encode(value) {
      return encodeURIComponent(String(value).trim());
    },
    _makeRequest({
      $ = this, path, params, headers, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(headers),
        params: params && utils.buildSearchParams(params),
        ...opts,
      });
    },
    async getOptionsPage({
      prevContext, fn, params = {}, mapper,
    }) {
      if (prevContext?.cursor === null) {
        return [];
      }
      const {
        data = [], meta = {},
      } = await fn.call(this, {
        params: {
          ...params,
          limit: 50,
          cursor: prevContext?.cursor,
        },
      });
      return {
        options: data.map(mapper),
        context: {
          cursor: meta.has_more && meta.next_cursor
            ? meta.next_cursor
            : null,
        },
      };
    },
    async *paginate({
      fn, args = {}, max,
    }) {
      let cursor;
      let count = 0;
      do {
        const {
          data = [], meta = {},
        } = await fn.call(this, {
          ...args,
          params: {
            ...args.params,
            cursor,
          },
        });
        for (const item of data) {
          yield item;
          if (max && ++count >= max) {
            return;
          }
        }
        const nextCursor = meta.has_more && meta.next_cursor;
        cursor = data.length && nextCursor !== cursor
          ? nextCursor
          : null;
      } while (cursor);
    },
    getMe(opts = {}) {
      return this._makeRequest({
        path: "/me",
        ...opts,
      });
    },
    listPostDrafts(opts = {}) {
      return this._makeRequest({
        path: "/posts/drafts",
        ...opts,
      });
    },
    getPostDraft({
      draftId, ...opts
    }) {
      return this._makeRequest({
        path: `/posts/drafts/${this._encode(draftId)}`,
        ...opts,
      });
    },
    createPostDraft(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/posts/drafts",
        ...opts,
      });
    },
    updatePostDraft({
      draftId, ...opts
    }) {
      return this._makeRequest({
        method: "PATCH",
        path: `/posts/drafts/${this._encode(draftId)}`,
        ...opts,
      });
    },
    deletePostDraft({
      draftId, ...opts
    }) {
      return this._makeRequest({
        method: "DELETE",
        path: `/posts/drafts/${this._encode(draftId)}`,
        ...opts,
      });
    },
    attachMediaFromUrl({
      draftId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/posts/drafts/${this._encode(draftId)}/upload-url`,
        ...opts,
      });
    },
    schedulePost({
      draftId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/posts/drafts/${this._encode(draftId)}/schedule`,
        ...opts,
      });
    },
    publishPost({
      draftId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/posts/drafts/${this._encode(draftId)}/commit`,
        ...opts,
      });
    },
    unschedulePost({
      draftId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/posts/drafts/${this._encode(draftId)}/unschedule`,
        ...opts,
      });
    },
    listPosts(opts = {}) {
      return this._makeRequest({
        path: "/posts",
        ...opts,
      });
    },
    getPost({
      postId, ...opts
    }) {
      return this._makeRequest({
        path: `/posts/${this._encode(postId)}`,
        ...opts,
      });
    },
    listCommentDrafts(opts = {}) {
      return this._makeRequest({
        path: "/comments/drafts",
        ...opts,
      });
    },
    getCommentDraft({
      commentDraftId, ...opts
    }) {
      return this._makeRequest({
        path: `/comments/drafts/${this._encode(commentDraftId)}`,
        ...opts,
      });
    },
    createCommentDraft(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/comments/drafts",
        ...opts,
      });
    },
    sendCommentDraft({
      commentDraftId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/comments/drafts/${this._encode(commentDraftId)}/commit`,
        ...opts,
      });
    },
    cancelCommentDraft({
      commentDraftId, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/comments/drafts/${this._encode(commentDraftId)}/cancel`,
        ...opts,
      });
    },
    likePost(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/likes",
        ...opts,
      });
    },
    getLike({
      postUrn, ...opts
    }) {
      return this._makeRequest({
        path: `/likes/${this._encode(postUrn)}`,
        ...opts,
      });
    },
    cancelLike({
      postUrn, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/likes/${this._encode(postUrn)}/cancel`,
        ...opts,
      });
    },
    sendConnectionRequest(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/connections",
        ...opts,
      });
    },
    getConnectionRequest({
      username, ...opts
    }) {
      return this._makeRequest({
        path: `/connections/${this._encode(username)}`,
        ...opts,
      });
    },
    cancelConnectionRequest({
      username, ...opts
    }) {
      return this._makeRequest({
        method: "POST",
        path: `/connections/${this._encode(username)}/cancel`,
        ...opts,
      });
    },
    listCuratedFeeds(opts = {}) {
      return this._makeRequest({
        path: "/engagement/feeds",
        ...opts,
      });
    },
    listPostsToComment(opts = {}) {
      return this._makeRequest({
        path: "/engagement/feed",
        ...opts,
      });
    },
    listCommentsToReply(opts = {}) {
      return this._makeRequest({
        path: "/engagement/comments",
        ...opts,
      });
    },
    searchInspirations(opts = {}) {
      return this._makeRequest({
        path: "/inspirations",
        ...opts,
      });
    },
    searchLeads(opts = {}) {
      return this._makeRequest({
        path: "/leads",
        ...opts,
      });
    },
    getAnalyticsOverview(opts = {}) {
      return this._makeRequest({
        path: "/analytics/overview",
        ...opts,
      });
    },
  },
};
