import tls from "tls";
import { URL } from "url";
import http from "../../http.app.mjs";

export default {
  key: "http-check-url-status-and-ssl",
  name: "Check URL Status, Response Time, and SSL Expiry",
  description: "Checks a URL's HTTP status code, response time in milliseconds, and SSL/TLS certificate expiration date. [See the documentation](https://iserversupport.com/tools/website-down-checker/)",
  version: "0.0.1",
  type: "action",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  props: {
    http,
    url: {
      type: "string",
      label: "URL",
      description: "The full URL to check (for example, `https://example.com`).",
    },
    timeoutMs: {
      type: "integer",
      label: "Timeout (ms)",
      description: "Request and TLS socket timeout in milliseconds.",
      default: 10000,
      optional: true,
    },
  },
  methods: {
    getSslDetails(hostname, port, timeoutMs) {
      return new Promise((resolve) => {
        const socket = tls.connect(
          {
            host: hostname,
            port,
            servername: hostname,
            rejectUnauthorized: false,
          },
          () => {
            const cert = socket.getPeerCertificate();
            const authorized = socket.authorized;
            socket.end();

            if (!cert || !cert.valid_to) {
              resolve({
                valid: false,
                error: "No peer certificate returned",
              });
              return;
            }

            const expiresAt = new Date(cert.valid_to);
            const daysRemaining = Math.floor(
              (expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
            );

            resolve({
              valid: authorized,
              subject: cert.subject?.CN || null,
              issuer: cert.issuer?.O || cert.issuer?.CN || null,
              validFrom: cert.valid_from,
              validTo: cert.valid_to,
              expiresAtIso: expiresAt.toISOString(),
              daysRemaining,
            });
          },
        );

        socket.setTimeout(timeoutMs, () => {
          socket.destroy();
          resolve({
            valid: false,
            error: "TLS connection timed out",
          });
        });

        socket.on("error", (err) => {
          resolve({
            valid: false,
            error: err.message,
          });
        });
      });
    },
  },
  async run({ $ }) {
    const parsed = new URL(this.url);
    const start = performance.now();

    let statusCode = null;
    let statusText = null;
    let ok = false;
    let httpError = null;

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      const response = await fetch(parsed.toString(), {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
      });
      clearTimeout(timer);

      statusCode = response.status;
      statusText = response.statusText;
      ok = response.ok;
    } catch (err) {
      httpError = err.message;
    }

    const responseTimeMs = Math.round(performance.now() - start);
    const ssl = parsed.protocol === "https:"
      ? await this.getSslDetails(
        parsed.hostname,
        parsed.port ? Number(parsed.port) : 443,
        this.timeoutMs,
      )
      : null;

    const result = {
      url: parsed.toString(),
      ok,
      statusCode,
      statusText,
      responseTimeMs,
      httpError,
      ssl,
    };

    $.summary.info(
      `Checked ${parsed.toString()}: status ${statusCode ?? "error"} in ${responseTimeMs}ms`,
    );

    return result;
  },
};
