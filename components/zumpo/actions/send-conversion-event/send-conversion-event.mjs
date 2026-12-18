import crypto from "node:crypto";
import { ConfigurationError } from "@pipedream/platform";
import zumpo from "../../zumpo.app.mjs";
import {
  CONVERSION_ACTION_SOURCES,
  CONVERSION_EVENT_NAMES,
  CONVERSION_MODES,
} from "../../common/constants.mjs";

export default {
  key: "zumpo-send-conversion-event",
  name: "Send Conversion Event",
  description:
    "Send a server-side conversion event (CAPI) to Zumpo for storage and forwarding to ad platforms. [See the documentation](https://docs.zumpo.io/events)",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    zumpo,
    profileId: {
      propDefinition: [
        zumpo,
        "profileId",
      ],
    },
    eventName: {
      type: "string",
      label: "Event Name",
      description:
        "Standard conversion event name (e.g. Purchase, Lead) or a custom event name (max 256 characters).",
      options: CONVERSION_EVENT_NAMES,
    },
    eventId: {
      type: "string",
      label: "Event ID",
      description:
        "Deduplication key for this conversion event (max 256 characters). Sending the same eventId again replaces the stored event. Auto-generated if omitted.",
      optional: true,
    },
    eventTime: {
      type: "integer",
      label: "Event Time (Unix Seconds)",
      description:
        "Unix timestamp in seconds when the conversion happened. Defaults to the current time.",
      optional: true,
    },
    value: {
      type: "string",
      label: "Conversion Value",
      description: "Optional monetary value of the conversion (e.g. '49.99').",
      optional: true,
    },
    currency: {
      type: "string",
      label: "Currency",
      description:
        "Optional ISO 4217 3-letter currency code (e.g. 'USD', 'EUR'). Recommended whenever Value is provided.",
      optional: true,
    },
    actionSource: {
      type: "string",
      label: "Action Source",
      description: "Where the conversion occurred.",
      options: CONVERSION_ACTION_SOURCES,
      optional: true,
    },
    sourceUrl: {
      type: "string",
      label: "Source URL",
      description:
        "Page URI where the event happened (stored with origin, path, and attribution parameters only).",
      optional: true,
    },
    email: {
      type: "string",
      label: "Customer Email",
      description: "Plaintext customer email (stored only as a SHA-256 hash by Zumpo).",
      optional: true,
    },
    phone: {
      type: "string",
      label: "Customer Phone",
      description: "Customer phone number, ideally E.164 (stored only as a SHA-256 hash).",
      optional: true,
    },
    externalId: {
      type: "string",
      label: "Customer External ID",
      description: "Stable customer identifier (stored only as a SHA-256 hash).",
      optional: true,
    },
    firstName: {
      type: "string",
      label: "Customer First Name",
      description: "Customer first name for ad-platform matching (not stored).",
      optional: true,
    },
    lastName: {
      type: "string",
      label: "Customer Last Name",
      description: "Customer last name for ad-platform matching (not stored).",
      optional: true,
    },
    ipAddress: {
      type: "string",
      label: "Customer IP Address",
      description: "Customer IP address for attribution matching (not stored).",
      optional: true,
    },
    userAgent: {
      type: "string",
      label: "Customer User Agent",
      description: "Customer browser User-Agent string (not stored).",
      optional: true,
    },
    country: {
      type: "string",
      label: "Customer Country",
      description: "ISO 3166-1 alpha-2 country code (e.g. 'us').",
      optional: true,
    },
    mode: {
      type: "string",
      label: "Delivery Mode",
      description:
        "'sync' sends to destinations before replying (200); 'async' queues sends and replies 202 immediately.",
      options: CONVERSION_MODES,
      default: "sync",
      optional: true,
    },
    testCode: {
      type: "string",
      label: "Meta Test Event Code",
      description:
        "Optional Meta Conversions API test_event_code (max 64 characters) for verifying events in Meta Events Manager without storing them.",
      optional: true,
    },
    idempotencyKey: {
      propDefinition: [
        zumpo,
        "idempotencyKey",
      ],
      description:
        "Required by Zumpo POST /v1/events. If omitted, derived automatically from profileId and eventId.",
    },
  },
  async run({ $ }) {
    let parsedValue;
    if (this.value !== undefined && this.value !== null && String(this.value).trim() !== "") {
      parsedValue = Number(this.value);
      if (!Number.isFinite(parsedValue)) {
        throw new ConfigurationError("Conversion Value must be a valid number.");
      }
    }

    const eventId = this.eventId?.trim() || `pd_${crypto.randomUUID()}`;
    const eventTime = this.eventTime ?? Math.floor(Date.now() / 1000);
    if (!Number.isInteger(eventTime) || eventTime < 1) {
      throw new ConfigurationError("Event Time must be a positive Unix timestamp in seconds.");
    }

    const user = {};
    if (this.email) {
      user.email = this.email;
    }
    if (this.phone) {
      user.phone = this.phone;
    }
    if (this.externalId) {
      user.externalId = this.externalId;
    }
    if (this.firstName) {
      user.firstName = this.firstName;
    }
    if (this.lastName) {
      user.lastName = this.lastName;
    }
    if (this.ipAddress) {
      user.ipAddress = this.ipAddress;
    }
    if (this.userAgent) {
      user.userAgent = this.userAgent;
    }
    if (this.country) {
      user.country = this.country;
    }

    const event = {
      eventName: this.eventName,
      eventTime,
      eventId,
      user,
    };
    if (parsedValue !== undefined) {
      event.value = parsedValue;
    }
    if (this.currency) {
      event.currency = this.currency.trim()
        .toUpperCase();
    }
    if (this.actionSource) {
      event.actionSource = this.actionSource;
    }
    if (this.sourceUrl) {
      event.sourceUrl = this.sourceUrl;
    }

    const data = {
      profileId: this.profileId,
      events: [
        event,
      ],
    };
    if (this.mode) {
      data.mode = this.mode;
    }
    if (this.testCode) {
      data.testCode = this.testCode;
    }

    // POST /v1/events requires Idempotency-Key (maxLength 255).
    const rawKey = this.idempotencyKey?.trim() || `pipedream:${this.profileId}:${eventId}`;
    const idempotencyKey = rawKey.slice(0, 255);

    const response = await this.zumpo.sendConversionEvents({
      $,
      data,
      idempotencyKey,
    });

    $.export(
      "$summary",
      `Sent conversion event '${this.eventName}' (${eventId})`,
    );

    return response;
  },
};
