import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import bulko from "../../bulko.app.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "bulko-new-reply",
  name: "New Reply",
  description: "Emit new event when a reply or bounce notice arrives for one of your campaigns. [See the documentation](https://bulko.io/api/v1/openapi.yaml)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    bulko,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    status: {
      propDefinition: [
        bulko,
        "replyStatus",
      ],
    },
  },
  methods: {
    _getLastId() {
      return this.db.get("lastId") || 0;
    },
    _setLastId(lastId) {
      this.db.set("lastId", lastId);
    },
    generateMeta(reply) {
      return {
        id: reply.id,
        summary: `New reply from ${reply.from}: ${reply.subject}`,
        ts: Date.parse(reply.received_at),
      };
    },
    async processReplies(maxResults) {
      const lastId = this._getLastId();
      const replies = [];
      const stream = this.bulko.paginateReplies({
        params: {
          status: this.status,
        },
      });
      for await (const reply of stream) {
        if (reply.id <= lastId || (maxResults && replies.length >= maxResults)) {
          break;
        }
        replies.push(reply);
      }
      if (!replies.length) {
        return;
      }
      this._setLastId(Math.max(...replies.map(({ id }) => id)));
      replies.reverse().forEach((reply) => {
        this.$emit(reply, this.generateMeta(reply));
      });
    },
  },
  hooks: {
    async deploy() {
      await this.processReplies(25);
    },
  },
  async run() {
    await this.processReplies();
  },
  sampleEmit,
};
