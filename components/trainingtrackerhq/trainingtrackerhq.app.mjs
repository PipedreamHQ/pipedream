import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "trainingtrackerhq",
  propDefinitions: {
    employeeId: {
      type: "string",
      label: "Employee ID",
      description: "The unique ID of the active employee (the `data[].id` field returned by **Find Employee**). Example: `0195c8b4-7e2a-7b1c-9d3e-1234567890ab`.",
      async options({ prevContext }) {
        const params = {
          active: true,
          limit: 100,
        };
        if (prevContext?.cursor) {
          params.cursor = prevContext.cursor;
        }
        const {
          data = [],
          meta = {},
        } = await this.listEmployees({
          params,
        });
        return {
          options: data.map((emp) => ({
            label: emp.email
              ? `${emp.name} (${emp.email})`
              : emp.name,
            value: emp.id,
          })),
          context: {
            cursor: meta.nextCursor ?? null,
          },
        };
      },
    },
    trainingItemId: {
      type: "string",
      label: "Training Program ID",
      description: "The unique ID of the training item or program (the `data[].id` field returned by **List Training Programs**). Example: `0195c8b4-8a1f-7c2d-8e4f-abcdef123456`.",
      async options({ prevContext }) {
        const params = {
          limit: 100,
        };
        if (prevContext?.cursor) {
          params.cursor = prevContext.cursor;
        }
        const {
          data = [],
          meta = {},
        } = await this.listTrainingPrograms({
          params,
        });
        return {
          options: data
            .filter((prog) => prog.active !== 0 && prog.active !== false)
            .map((prog) => ({
              label: prog.name,
              value: prog.id,
            })),
          context: {
            cursor: meta.nextCursor ?? null,
          },
        };
      },
    },
    days: {
      type: "integer",
      label: "Lead Time (Days)",
      description: "How many days ahead to watch for expiring certifications (1 to 365). Example: `30`.",
      default: 30,
      min: 1,
      max: 365,
      optional: true,
    },
    includeExpired: {
      type: "boolean",
      label: "Include Already Expired",
      description: "Set to `true` to also return approved certifications that have already expired, or `false` for upcoming expirations only. Example: `false`.",
      default: false,
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of records to return per page (1 to 100). Example: `50`.",
      default: 50,
      min: 1,
      max: 100,
      optional: true,
    },
  },
  methods: {
    _baseUrl() {
      return "https://trainingtrackerhq.com/api/v1";
    },
    _headers() {
      return {
        Authorization: `Bearer ${this.$auth.api_key}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      };
    },
    _makeRequest({
      $ = this,
      path,
      ...opts
    }) {
      return axios($, {
        url: `${this._baseUrl()}${path}`,
        headers: this._headers(),
        ...opts,
      });
    },
    getWorkspace(opts = {}) {
      return this._makeRequest({
        path: "/me",
        ...opts,
      });
    },
    listEmployees(opts = {}) {
      return this._makeRequest({
        path: "/people",
        ...opts,
      });
    },
    listTrainingPrograms(opts = {}) {
      return this._makeRequest({
        path: "/programs",
        ...opts,
      });
    },
    listExpiringCertifications(opts = {}) {
      return this._makeRequest({
        path: "/records/expiring",
        ...opts,
      });
    },
    logTrainingCompletion(opts = {}) {
      return this._makeRequest({
        method: "POST",
        path: "/records",
        ...opts,
      });
    },
  },
};
