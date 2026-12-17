import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import app from "../../proxy_monster.app.mjs";

export default {
  key: "proxy_monster-new-service",
  name: "New Service",
  description: "Emit new event when a new proxy service appears on the proxy.monster account (an order was delivered). [See the documentation](https://github.com/proxy-monster/docs/blob/main/docs/api-reference/services.md)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    app,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
  },
  hooks: {
    async deploy() {
      await this.poll(10);
    },
  },
  methods: {
    _getSeen() {
      return this.db.get("seen") ?? [];
    },
    _setSeen(ids) {
      this.db.set("seen", ids.slice(-1000));
    },
    async poll(max) {
      const { data } = await this.app.listServices({
        params: {
          limit: 100,
        },
      });
      const seen = new Set(this._getSeen());
      const fresh = data
        .filter((service) => !seen.has(service.id))
        .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
      const toEmit = max
        ? fresh.slice(-max)
        : fresh;
      for (const service of toEmit) {
        this.$emit(service, {
          id: service.id,
          summary: `New ${service.product} service ${service.id}`,
          ts: Date.parse(service.created_at) || Date.now(),
        });
      }
      this._setSeen([
        ...seen,
        ...fresh.map((service) => service.id),
      ]);
    },
  },
  async run() {
    await this.poll();
  },
};
