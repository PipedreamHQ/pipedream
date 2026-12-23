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
        if (status === 409) {
          throw new ConfigurationError("Event pending or ID reused with different input. Retry the same request later or assign a unique ID to a new check.");
        }
        if (status === 401 || status === 403) {
          throw new ConfigurationError("Check API credentials and access to the selected verification mode.");
        }
        throw new Error(`EmailValidly verification failed (${Number.isInteger(status) ? status : "connection error"}). Reuse the same event ID when retrying.`);
      }
    },
  },
};
