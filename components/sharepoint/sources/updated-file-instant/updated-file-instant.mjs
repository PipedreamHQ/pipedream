// # Scopes (INTC-482). App-level scope data is in components/sharepoint/scopes.yaml, including the `options`
// # entry for each prop listed in option_props. To read this block, strip the leading "// " and parse it as YAML.
// scopes:
//   calls:
//     - call: GET /drives/{driveId}/root/delta
//       requires: [[Files.Read.All, Sites.Read.All]]
//     - call: GET /drives/{driveId}/items/{id}
//       requires: [[Files.Read.All, Sites.Read.All]]
//   option_props: [siteId, driveId, folderId, fileIds]
//   requires: [[Files.Read.All, Sites.Read.All]]
//   webhook:
//     create:
//       call: POST /subscriptions (resource drives/{driveId}/root)
//       requires: [[Files.Read.All, Sites.Read.All]]
//     renew:
//       call: PATCH /subscriptions/{id}
//       requires: [[Sites.Read.All]]
//     delete:
//       call: DELETE /subscriptions/{id}
//       requires: [[Sites.Read.All]]
//   confidence: verified
//   notes: Verified with Sites.Read.All as the only non-identity scope (reads, create, renew, delete). The docs list Files.Read.All to create and Files.ReadWrite.All to renew or delete, but the calls succeeded without either. A report that renewal needs Files.ReadWrite.All was not reproduced. Files.Read.All alone was not tested. OneDrive for Business allows subscribing to the drive root only, which is what the code does.
//   docs:
//     - https://learn.microsoft.com/en-us/graph/api/subscription-post-subscriptions
//     - https://learn.microsoft.com/en-us/graph/api/subscription-update
//     - https://learn.microsoft.com/en-us/graph/api/subscription-delete
//     - https://learn.microsoft.com/en-us/graph/api/driveitem-delta

import { randomUUID } from "crypto";
import sharepoint from "../../sharepoint.app.mjs";
import {
  LIST_ITEM_FIELDS_EXPAND,
  WEBHOOK_SUBSCRIPTION_RENEWAL_SECONDS,
} from "../../common/constants.mjs";

export default {
  key: "sharepoint-updated-file-instant",
  name: "File Updated or Deleted (Instant)",
  description: "Emit a new event when specific files are updated or deleted in a SharePoint document library",
  version: "0.0.9",
  type: "source",
  dedupe: "unique",
  props: {
    sharepoint,
    db: "$.service.db",
    http: {
      type: "$.interface.http",
      customResponse: true,
    },
    timer: {
      label: "Subscription renewal schedule",
      description:
        "Microsoft Graph subscriptions expire after 30 days. " +
        "This timer automatically renews the subscription. " +
        "**You should not need to modify this schedule.**",
      type: "$.interface.timer",
      static: {
        intervalSeconds: WEBHOOK_SUBSCRIPTION_RENEWAL_SECONDS,
      },
      hidden: true,
    },
    siteId: {
      propDefinition: [
        sharepoint,
        "siteId",
      ],
    },
    driveId: {
      propDefinition: [
        sharepoint,
        "driveId",
        (c) => ({
          siteId: c.siteId,
        }),
      ],
    },
    folderId: {
      propDefinition: [
        sharepoint,
        "folderId",
        (c) => ({
          siteId: c.siteId,
          driveId: c.driveId,
        }),
      ],
      description: "Optional: Select a folder to browse files from. Leave empty to browse from the drive root. " +
        "This helps you navigate to the files you want to monitor.",
    },
    fileIds: {
      propDefinition: [
        sharepoint,
        "fileIds",
        (c) => ({
          siteId: c.siteId,
          driveId: c.driveId,
          folderId: c.folderId,
        }),
      ],
      label: "Files to Monitor",
      description:
        "Select one or more files to monitor for changes. " +
        "You'll receive a real-time event whenever any of these files are modified or deleted.\n\n" +
        "**Important:** Only the selected files will trigger events. Changes to other files in the drive will be ignored. " +
        "This ensures you only receive notifications for the documents you care about.",
    },
  },
  hooks: {
    async activate() {
      // Generate a unique client state for validating incoming webhooks
      const clientState = randomUUID();

      // Resolve wrapped prop values
      const driveId = this.sharepoint.resolveWrappedValue(this.driveId);

      // Create subscription on the drive root
      // We'll filter to specific files when notifications arrive
      const subscription = await this.sharepoint.createSubscription({
        resource: `drives/${driveId}/root`,
        notificationUrl: this.http.endpoint,
        changeType: "updated",
        clientState,
      });

      console.log(
        `Created subscription ${subscription.id}, expires: ${subscription.expirationDateTime}`,
      );

      // Store subscription metadata
      this._setSubscription({
        id: subscription.id,
        expirationDateTime: subscription.expirationDateTime,
        clientState,
      });

      // Store the file IDs we're monitoring (unwrap labeled values and parse JSON)
      const wrappedFileIds = this.sharepoint.resolveWrappedArrayValues(this.fileIds);
      // Parse JSON strings to extract just the IDs, handle objects, and trim strings
      const fileIds = wrappedFileIds.map((fileId) => {
        // Handle object values directly
        if (typeof fileId === "object" && fileId !== null) {
          if (!fileId.id) {
            console.log(`Warning: Object fileId missing 'id' field: ${JSON.stringify(fileId)}`);
            return String(fileId);
          }
          return fileId.id;
        }

        // Handle string values - trim whitespace first
        if (typeof fileId === "string") {
          const trimmedFileId = fileId.trim();
          if (trimmedFileId.startsWith("{")) {
            try {
              const parsed = JSON.parse(trimmedFileId);
              if (!parsed || !parsed.id) {
                throw new Error("Parsed object missing 'id' field");
              }
              return parsed.id;
            } catch (e) {
              console.log(`Warning: Failed to parse fileId: ${trimmedFileId}, error: ${e.message}`);
              return trimmedFileId;
            }
          }
          return trimmedFileId;
        }

        return fileId;
      });
      this._setMonitoredFileIds(fileIds);

      // Initialize delta tracking - get current state so we only see future changes
      const deltaResponse = await this.sharepoint.getDriveDelta({
        driveId,
      });
      // Follow pagination to get the final deltaLink
      let nextLink = deltaResponse["@odata.nextLink"];
      let deltaLink = deltaResponse["@odata.deltaLink"];
      while (nextLink && !deltaLink) {
        const nextResponse = await this.sharepoint.getDriveDelta({
          driveId,
          deltaLink: nextLink,
        });
        nextLink = nextResponse["@odata.nextLink"];
        deltaLink = nextResponse["@odata.deltaLink"];
      }
      this._setDeltaLink(deltaLink);
      console.log("Initialized delta tracking");
    },
    async deactivate() {
      const subscription = this._getSubscription();
      if (subscription?.id) {
        try {
          await this.sharepoint.deleteSubscription({
            subscriptionId: subscription.id,
          });
          console.log(`Deleted subscription ${subscription.id}`);
        } catch (err) {
          console.log(`Error deleting subscription: ${err.message}`);
        }
      }

      // Clear stored state
      this._setSubscription(null);
      this._setMonitoredFileIds(null);
      this._setDeltaLink(null);
    },
  },
  methods: {
    _getSubscription() {
      return this.db.get("subscription");
    },
    _setSubscription(subscription) {
      this.db.set("subscription", subscription);
    },
    _getMonitoredFileIds() {
      return this.db.get("monitoredFileIds") || [];
    },
    _setMonitoredFileIds(fileIds) {
      this.db.set("monitoredFileIds", fileIds);
    },
    _getDeltaLink() {
      return this.db.get("deltaLink");
    },
    _setDeltaLink(deltaLink) {
      this.db.set("deltaLink", deltaLink);
    },
    async renewSubscription() {
      const subscription = this._getSubscription();
      if (!subscription?.id) {
        console.log("No subscription to renew");
        return {
          success: true,
          skipped: true,
        };
      }

      try {
        const updated = await this.sharepoint.updateSubscription({
          subscriptionId: subscription.id,
        });

        this._setSubscription({
          ...subscription,
          expirationDateTime: updated.expirationDateTime,
        });

        console.log(
          `Renewed subscription ${subscription.id}, expires: ${updated.expirationDateTime}`,
        );
        return {
          success: true,
        };
      } catch (error) {
        const status = error.response?.status;

        // Subscription not found - needs recreation
        if (status === 404) {
          console.log("Subscription not found, will recreate...");
          return {
            success: false,
            shouldRecreate: true,
          };
        }

        // Auth errors - don't retry
        if ([
          401,
          403,
        ].includes(status)) {
          console.error(`Auth error renewing subscription: ${error.message}`);
          return {
            success: false,
            shouldRecreate: false,
          };
        }

        // Other errors - log but don't recreate (will retry on next timer tick)
        console.error(`Error renewing subscription: ${error.message}`);
        return {
          success: false,
          shouldRecreate: false,
        };
      }
    },
    async buildEmitPayload(file, freshFile) {
      return {
        eventType: file.deleted
          ? "deleted"
          : "updated",
        file,
        downloadUrl:
          freshFile?.["@microsoft.graph.downloadUrl"] ?? null,
        listItemFields:
          freshFile?.listItem?.fields ?? null,
      };
    },
    generateMeta(file) {
      // Use lastModifiedDateTime for updated files, deletedDateTime for deleted files
      // Fall back to current time only if neither is available
      let ts;
      if (file.lastModifiedDateTime) {
        ts = Date.parse(file.lastModifiedDateTime);
      } else if (file.deletedDateTime) {
        ts = Date.parse(file.deletedDateTime);
      } else {
        ts = Date.now();
      }

      const action = file.deleted
        ? "deleted"
        : "updated";
      return {
        id: `${file.id}-${ts}`,
        summary: `File ${action}: ${file.name}`,
        ts,
      };
    },
  },
  async run(event) {
    // Handle subscription validation request from Microsoft
    // https://learn.microsoft.com/en-us/graph/change-notifications-delivery-webhooks#notificationurl-validation
    if (event.query?.validationToken) {
      console.log("Responding to validation request");
      this.http.respond({
        status: 200,
        headers: {
          "Content-Type": "text/plain",
        },
        body: event.query.validationToken,
      });
      return;
    }

    // Handle timer event - renew subscription
    if (event.timestamp) {
      const result = await this.renewSubscription();

      if (!result.success && result.shouldRecreate) {
        console.log("Recreating subscription...");
        await this.hooks.activate.call(this);
      }
      return;
    }

    // Handle webhook notification
    const { body } = event;

    if (!body?.value?.length) {
      console.log("No notifications in webhook payload");
      this.http.respond({
        status: 202,
        body: "",
      });
      return;
    }

    // Filter to only valid notifications for this subscription
    const subscription = this._getSubscription();
    const clientState = subscription?.clientState;

    const validNotifications = body.value.filter((notification) => {
      if (notification.clientState !== clientState) {
        console.log(
          `Warning: Ignoring notification with unexpected clientState: ${notification.clientState}`,
        );
        return false;
      }
      return true;
    });

    if (validNotifications.length === 0) {
      console.log("No valid notifications after clientState filtering");
      this.http.respond({
        status: 202,
        body: "",
      });
      return;
    }

    // Acknowledge receipt after validation
    this.http.respond({
      status: 202,
      body: "",
    });

    // Use delta API to find what actually changed
    const driveId = this.sharepoint.resolveWrappedValue(this.driveId);
    const monitoredFileIds = this._getMonitoredFileIds();
    let deltaLink = this._getDeltaLink();

    console.log("Monitored file IDs:", JSON.stringify(monitoredFileIds));
    console.log("Fetching delta changes...");

    const changedFiles = [];
    let hasMore = true;

    while (hasMore) {
      const deltaResponse = await this.sharepoint.getDriveDelta({
        driveId,
        deltaLink,
      });

      // Find files that changed and are in our monitored list
      // Include both updated files (item.file) and deleted files (item.deleted)
      for (const item of deltaResponse.value || []) {
        if ((item.file || item.deleted) && monitoredFileIds.includes(item.id)) {
          changedFiles.push(item);
        }
      }

      // Update for next iteration or final storage
      if (deltaResponse["@odata.nextLink"]) {
        deltaLink = deltaResponse["@odata.nextLink"];
      } else {
        deltaLink = deltaResponse["@odata.deltaLink"];
        hasMore = false;
      }
    }

    // Store the new deltaLink for next time
    this._setDeltaLink(deltaLink);

    console.log(`Found ${changedFiles.length} changed monitored files`);

    // Fetch fresh data for non-deleted files in parallel
    // Delta response lacks downloadUrl and listItem fields
    const nonDeletedFiles = changedFiles.filter((f) => !f.deleted);
    const freshResults = await Promise.allSettled(
      nonDeletedFiles.map((file) =>
        this.sharepoint.getDriveItem({
          driveId,
          fileId: file.id,
          params: {
            $expand: LIST_ITEM_FIELDS_EXPAND,
          },
        })),
    );
    const freshDataMap = new Map();
    freshResults.forEach((result, i) => {
      if (result.status === "fulfilled") {
        freshDataMap.set(nonDeletedFiles[i].id, result.value);
      } else {
        console.log(
          `Could not fetch details for ${nonDeletedFiles[i].name}: `
          + `${result.reason?.message}`,
        );
      }
    });

    // Emit events for each changed file
    for (const file of changedFiles) {
      const freshFile = freshDataMap.get(file.id);
      const payload =
        await this.buildEmitPayload(file, freshFile);
      this.$emit(payload, this.generateMeta(file));
    }
  },
};
