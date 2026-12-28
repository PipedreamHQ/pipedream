import { axios } from "@pipedream/platform";

const DEFAULT_BASE_URL = "https://alerts.change-monitor-alerts.com";

export default {
  type: "app",
  app: "railwatch",
  propDefinitions: {
    vertical: {
      type: "string",
      label: "Monitor Type",
      description: "The RailWatch monitor vertical slug (defaults to `2gis-places-saas`).",
      async options() {
        const verticals = await this.listMonitorVerticals();
        return verticals
          .filter((item) => item.configured !== false)
          .map((item) => ({
            label: item.name || item.slug,
            value: item.slug,
          }));
      },
    },
    watchId: {
      type: "string",
      label: "Monitor",
      description: "Select one of your active RailWatch monitors.",
      async options() {
        const monitors = await this.listMyMonitors();
        return monitors.map((monitor) => ({
          label: `${monitor.name || monitor.query} (${monitor.vertical})`,
          value: monitor.watchId,
        }));
      },
    },
    query: {
      type: "string",
      label: "2GIS Business Search or URL",
      description: "Enter a keyword and 2GIS city as `domain/alias` (for example `dentist in kz/almaty` or `coffee @ ae/dubai`), or paste a 2GIS search link (`https://2gis.ae/dubai/search/pharmacy`). Supported domains: ru, ae, kz, kg, uz, az, cz, cl, com.cy.",
    },
    name: {
      type: "string",
      label: "Monitor Name",
      description: "Optional display name for the monitor.",
      optional: true,
    },
    minDropPct: {
      type: "integer",
      label: "Minimum Price Drop (%)",
      description: "Optional minimum price-drop percentage for price-monitoring verticals (not used by 2GIS place alerts).",
      min: 1,
      max: 95,
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of recent change alerts to fetch (1 to 100).",
      default: 25,
      min: 1,
      max: 100,
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return (process.env.RAILWATCH_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
    },
    _headers() {
      const headers = {
        "Accept": "application/json",
        "Content-Type": "application/json",
      };
      const token = this.$auth?.oauth_access_token;
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      return headers;
    },
    async _callMcpTool($, toolName, args = {}) {
      const payload = await axios($ || this, {
        method: "POST",
        url: `${this._baseUrl()}/mcp`,
        headers: this._headers(),
        data: {
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: {
            name: toolName,
            arguments: args,
          },
        },
      });
      if (payload?.error) {
        throw new Error(payload.error.message || "RailWatch rejected the request.");
      }
      const result = payload?.result || {};
      if (result.isError) {
        const message = result.structuredContent?.error || "RailWatch returned a tool error.";
        throw new Error(message);
      }
      if (result.structuredContent) {
        return result.structuredContent;
      }
      const text = result.content?.[0]?.text;
      if (text) {
        return JSON.parse(text);
      }
      throw new Error("RailWatch returned an empty MCP response.");
    },
    mapAlert(event) {
      return {
        id: event.eventId || "",
        eventId: event.eventId || "",
        watchId: event.watchId || "",
        watchName: event.watchName || "",
        vertical: event.vertical || "",
        changeType: event.changeType || "",
        title: event.title || "",
        summary: event.summary || "",
        url: event.url || "",
        detectedAt: event.detectedAt || "",
      };
    },
    mapMonitor(monitor) {
      return {
        id: monitor.watchId || "",
        watchId: monitor.watchId || "",
        name: monitor.name || "",
        vertical: monitor.vertical || "",
        query: monitor.query || "",
        channel: monitor.channel || "",
        intervalMinutes: Number(monitor.intervalMinutes || 0),
        active: Boolean(monitor.active),
        alertsSent: Number(monitor.alertsSent || 0),
        createdAt: monitor.createdAt || "",
      };
    },
    mapCreatedMonitor(data) {
      return {
        id: data.watchId || "",
        watchId: data.watchId || "",
        vertical: data.vertical || "",
        query: data.query || "",
        intervalMinutes: Number(data.intervalMinutes || 0),
        channel: data.channel || "",
        plan: data.plan || "",
        sharedSubscribers: Number(data.sharedSubscribers || 0),
      };
    },
    async listMonitorVerticals($) {
      const data = await this._callMcpTool($, "list_monitor_verticals", {});
      return Array.isArray(data.verticals)
        ? data.verticals
        : [];
    },
    async listMyMonitors($) {
      const data = await this._callMcpTool($, "list_my_monitors", {});
      const monitors = Array.isArray(data.monitors)
        ? data.monitors
        : [];
      return monitors.map((item) => this.mapMonitor(item));
    },
    async getRecentAlerts($, {
      watchId, limit = 25,
    } = {}) {
      const args = {
        limit,
      };
      if (watchId) {
        args.watch_id = watchId;
      }
      const data = await this._callMcpTool($, "get_recent_alerts", args);
      const events = Array.isArray(data.events)
        ? data.events
        : [];
      return events.map((item) => this.mapAlert(item));
    },
    async createFreeMonitor($, {
      vertical = "2gis-places-saas",
      query,
      name,
      minDropPct,
    }) {
      const args = {
        vertical_slug: vertical,
        query,
      };
      if (name) {
        args.name = name;
      }
      if (minDropPct !== undefined && minDropPct !== null) {
        args.min_drop_pct = minDropPct;
      }
      const data = await this._callMcpTool($, "create_free_monitor", args);
      return this.mapCreatedMonitor(data);
    },
    async pauseMyMonitor($, {
      watchId, active = false,
    }) {
      return this._callMcpTool($, "pause_my_monitor", {
        watch_id: watchId,
        active,
      });
    },
  },
};
