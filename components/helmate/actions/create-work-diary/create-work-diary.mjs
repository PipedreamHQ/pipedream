import helmate from "../../helmate.app.mjs";

export default {
  key: "helmate-create-work-diary",
  name: "Create Work Diary",
  description: "Create a work diary entry on a Helmate project. [See the documentation](https://helmate.ai/en/api).",
  version: "0.0.1",
  type: "action",
  ai: "optimized",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: false,
  },
  props: {
    helmate,
    projectId: {
      propDefinition: [
        helmate,
        "projectId",
      ],
    },
    notes: {
      type: "string",
      label: "Notes",
      description: "Diary notes for the day",
      optional: true,
    },
    date: {
      type: "string",
      label: "Date",
      description: "Diary date (YYYY-MM-DD)",
      optional: true,
    },
    location: {
      type: "string",
      label: "Location",
      optional: true,
    },
    weather: {
      type: "string",
      label: "Weather",
      optional: true,
    },
    workers: {
      type: "string",
      label: "Workers",
      description: "Crew / workers note",
      optional: true,
    },
  },
  async run({ $ }) {
    const response = await this.helmate.createWorkDiary({
      $,
      projectId: this.projectId,
      data: {
        notes: this.notes,
        date: this.date,
        location: this.location,
        weather: this.weather,
        workers: this.workers,
      },
    });
    $.export("$summary", `Created work diary on project ${this.projectId}`);
    return response;
  },
};
