import {
  axios, ConfigurationError,
} from "@pipedream/platform";

export default {
  type: "app",
  app: "emailvalidly",
  methods: {
    async verify({
      $, email, eventId, deep = false,
    }) {
      const key = this.$auth?.api_key;
      if (typeof key !== "string" || !key || /\s/.test(key)) {
        throw new ConfigurationError("Connect an EmailValidly API key.");
      }
      if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+$/.test(email)) {
        throw new ConfigurationError("Supply one email address without spaces.");
      }
      if (typeof eventId !== "string" || !/^[A-Za-z0-9_-]{8,100}$/.test(eventId)) {
        throw new ConfigurationError("Use an event ID of 8–100 letters, digits, underscores or hyphens.");
      }
      if (typeof deep !== "boolean") {
        throw new ConfigurationError("Deep check must be a boolean.");
      }
      try {
        return await axios($, {
          url: "https://www.emailvalidly.com/v1/verify",
          method: "POST",
          headers: {
            "Authorization": `Bearer ${key}`,
            "Idempotency-Key": eventId,
            "Content-Type": "application/json",
          },
          timeout: 45000,
          maxRedirects: 0,
          data: {
            email,
            deep,
          },
        });
      } catch (err) {
        const status = err.response?.status;
        const reasons = {
          400: "Invalid verification request",
          401: "Authentication failed",
          402: "Payment required",
          403: "Access denied",
          409: "Pending request or conflicting event ID",
          422: "Input validation failed",
          429: "Rate limit reached",
          503: "Service unavailable",
        };
        const hint = err.response?.headers?.["retry-after"];
        let retry = "";
        if (/^\d{1,9}$/.test(String(hint))) {
          retry = ` Retry after ${Number(hint)} seconds.`;
        } else if (typeof hint === "string" && Number.isFinite(Date.parse(hint))) {
          retry = ` Retry after ${new Date(hint).toUTCString()}.`;
        }
        const code = Number.isInteger(status) ? status : "connection error";
        const reason = reasons[code] || "Verification failed";
        throw new Error(`EmailValidly (${code}): ${reason}.${retry} Reuse the same event ID only for retries with unchanged input.`);
      }
    },
  },
};
