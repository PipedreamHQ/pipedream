import trustline from "../../trustline.app.mjs";
import { verifySignature } from "../../common/utils.mjs";
import sampleEmit from "./test-event.mjs";

export default {
  key: "trustline-new-document-completed",
  name: "New Document Completed (Instant)",
  description: "Emit new event when every signer has signed a document and the signed PDF and audit certificate are ready. [See the documentation](https://trustline.app/docs/agents/events)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    trustline,
    db: "$.service.db",
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
  },
  hooks: {
    async deploy() {
      const docs = await this.trustline.listDocuments({
        params: {
          status: "completed",
          limit: 10,
        },
      });
      for (const doc of [
        ...docs,
      ].reverse()) {
        const document = await this.trustline.getDocument({
          documentId: doc.id,
        });
        this.$emit({
          id: `${doc.id}.completed`,
          type: "envelope.completed",
          created: null,
          envelope: {
            id: doc.id,
            status: doc.status,
          },
          data: {
            signedSha256: document.signedSha256,
          },
          title: doc.title,
          document,
        }, {
          id: doc.id,
          summary: `Document completed: ${doc.title}`,
          ts: Date.now(),
        });
      }
    },
    async activate() {
      const {
        id, secret,
      } = await this.trustline.createHook({
        data: {
          url: this.http.endpoint,
          events: [
            "envelope.completed",
          ],
        },
      });
      this._setHook({
        id,
        secret,
      });
    },
    async deactivate() {
      const hook = this._getHook();
      if (hook?.id) {
        await this.trustline.deleteHook({
          hookId: hook.id,
        });
      }
      this._setHook(null);
    },
  },
  methods: {
    _getHook() {
      return this.db.get("hook");
    },
    _setHook(hook) {
      this.db.set("hook", hook);
    },
  },
  async run(event) {
    const hook = this._getHook();
    const ok = verifySignature(hook?.secret, event.headers?.["trustline-signature"], event.bodyRaw, Math.floor(Date.now() / 1000));
    if (!ok) {
      this.http.respond({
        status: 401,
      });
      return;
    }
    this.http.respond({
      status: 200,
    });
    const body = event.body;
    if (body?.type !== "envelope.completed") return;
    const documentId = body.envelope.id;
    const [
      document,
      downloads,
    ] = await Promise.all([
      this.trustline.getDocument({
        documentId,
      }),
      this.trustline.getDownloadLinks({
        documentId,
      }),
    ]);
    this.$emit({
      ...body,
      document,
      downloads,
    }, {
      id: documentId,
      summary: `Document completed: ${documentId}`,
      ts: Date.parse(body.created) || Date.now(),
    });
  },
  sampleEmit,
};
