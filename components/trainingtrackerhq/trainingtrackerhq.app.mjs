import { axios } from "@pipedream/platform";

export default {
  type: "app",
  app: "trainingtrackerhq",
  propDefinitions: {
    employeeId: {
      type: "string",
      label: "Employee ID",
      description: "The employee to log training completion for.",
      async options({ prevContext }) {
        const params = {
          status: "active",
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
      description: "The training program/item completed by the employee.",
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
          options: data.map((prog) => ({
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
      description: "How many days ahead to watch for expiring certifications (1 to 365).",
      default: 30,
      min: 1,
      max: 365,
      optional: true,
    },
    includeExpired: {
      type: "boolean",
      label: "Include Already Expired",
      description: "Enable to also return approved certifications that have already expired.",
      default: false,
      optional: true,
    },
    limit: {
      type: "integer",
      label: "Limit",
      description: "Maximum number of records to return (1 to 100).",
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
