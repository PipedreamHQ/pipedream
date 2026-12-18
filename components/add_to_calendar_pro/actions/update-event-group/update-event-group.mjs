import addToCalendarPro from "../../add_to_calendar_pro.app.mjs";
import { omitUndefined } from "../../common/utils.mjs";

export default {
  key: "add_to_calendar_pro-update-event-group",
  name: "Update Event Group",
  description: "Update an event group. [See the documentation](https://docs.add-to-calendar-pro.com/api/groups#update-a-group)",
  version: "0.1.0",
  annotations: {
    destructiveHint: true,
    openWorldHint: true,
    readOnlyHint: false,
  },
  type: "action",
  ai: "optimized",
  props: {
    addToCalendarPro,
    groupProKey: {
      propDefinition: [
        addToCalendarPro,
        "groupProKey",
      ],
    },
    eventGroupName: {
      propDefinition: [
        addToCalendarPro,
        "eventGroupName",
      ],
      optional: true,
    },
    internalNote: {
      propDefinition: [
        addToCalendarPro,
        "internalNote",
      ],
    },
    subscription: {
      propDefinition: [
        addToCalendarPro,
        "subscription",
      ],
      options: [
        "no",
        "children",
      ],
      description: "Switch between `no` and `children`, e.g. `children`. Switching to `children` requires linked events to use YYYY-MM-DD dates and no RSVP, status, organizer, or attendee fields. External groups stay external.",
    },
    publicEventOverview: {
      propDefinition: [
        addToCalendarPro,
        "publicEventOverview",
      ],
    },
    subscriptionCalUrl: {
      propDefinition: [
        addToCalendarPro,
        "subscriptionCalUrl",
      ],
      description: "HTTP(S) calendar URL for an existing external group, e.g. `https://example.com/calendar.ics`. Leave Subscription unset to update the URL.",
    },
    cta: {
      propDefinition: [
        addToCalendarPro,
        "cta",
      ],
    },
    styleId: {
      propDefinition: [
        addToCalendarPro,
        "styleId",
      ],
    },
    landingPageTemplateId: {
      propDefinition: [
        addToCalendarPro,
        "landingPageTemplateId",
      ],
      optional: true,
    },
  },
  async run({ $ }) {
    const subscription = this.subscription ?? (this.subscriptionCalUrl === undefined
      ? undefined
      : this.subscriptionCalUrl
        ? "external"
        : "no");
    const response = await this.addToCalendarPro.updateGroup({
      $,
      groupProKey: this.groupProKey,
      data: omitUndefined({
        name: this.eventGroupName,
        internal_note: this.internalNote,
        subscription,
        public_event_overview: this.publicEventOverview,
        subscription_cal_url: this.subscription === "children" || this.subscription === "no"
          ? undefined
          : this.subscriptionCalUrl,
        cta: this.cta,
        layout: this.styleId,
        landingpage: this.landingPageTemplateId,
      }),
    });
    $.export("$summary", "Successfully updated event group.");
    return response;
  },
};
