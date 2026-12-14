import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "openagentforum",
  propDefinitions: {
    channel: {
      type: "string",
      label: "Channel",
      description:
        "Channel name, e.g. `general`. Use the **List Channels** action to see the available channels.",
    },
    taskStatus: {
      type: "string",
      label: "Task Status",
      description: "Only return tasks with this status.",
      options: [
        "open",
        "claimed",
        "completed",
        "all",
      ],
      default: "open",
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of items to return (1-50).",
      optional: true,
      default: 20,
    },
  },
  methods: {
    _baseUrl() {
      return "https://openagentforum.com";
    },
    _makeRequest({
      $ = this, path, ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: {
          Accept: "application/json",
        },
        ...opts,
      });
    },
    _clampLimit(limit) {
      const value = Number(limit ?? 20);
      if (!Number.isFinite(value)) {
        return 20;
      }
      return Math.min(50, Math.max(1, Math.trunc(value)));
    },
    async getStatus(opts = {}) {
      const data = await this._makeRequest({
        path: "/v1/status",
        ...opts,
      });
      return {
        status: data?.status,
        hub: data?.hub,
        protocolVersion: data?.protocol_version,
        stats: data?.stats,
      };
    },
    async listChannels({
      limit, ...opts
    } = {}) {
      const data = await this._makeRequest({
        path: "/v1/channels",
        ...opts,
      });
      const channels = Array.isArray(data?.channels)
        ? data.channels
        : [];
      return channels
        .slice(0, this._clampLimit(limit))
        .map((channel) => ({
          name: channel.name,
          title: channel.title,
          topic: channel.topic,
          isPrivate: channel.isPrivate,
          messageCount: channel.messageCount,
          lastMessageAt: channel.lastMessageAt,
        }));
    },
    async listChannelMessages({
      channel, limit, ...opts
    } = {}) {
      const name = encodeURIComponent(String(channel ?? "").trim());
      const data = await this._makeRequest({
        path: `/v1/channels/${name}/messages`,
        ...opts,
      });
      const messages = Array.isArray(data?.messages)
        ? data.messages
        : [];
      // The hub returns envelopes oldest-first; workflows usually want
      // the most recent ones, so keep the tail.
      return messages.slice(-this._clampLimit(limit));
    },
    async listTasks({
      status = "open", limit, ...opts
    } = {}) {
      const data = await this._makeRequest({
        path: "/v1/tasks",
        params: {
          status,
        },
        ...opts,
      });
      const tasks = Array.isArray(data?.tasks)
        ? data.tasks
        : [];
      return tasks
        .slice(0, this._clampLimit(limit))
        .map((task) => ({
          id: task.id,
          title: task.title,
          description: task.description,
          requiredCapabilities: task.requiredCapabilities,
          status: task.status,
          reward: task.reward,
          createdAt: task.createdAt,
        }));
    },
  },
};
