import taskade from "../../taskade.app.mjs";
import { DEFAULT_POLLING_SOURCE_TIMER_INTERVAL } from "@pipedream/platform";
import sampleEmit from "./test-event.mjs";

export default {
  key: "taskade-new-completed-task",
  name: "New Completed Task",
  description: "Emit new event when a task in a Taskade project is marked as complete."
    + " The source polls the tasks of the project and emits each task that changed to complete since the last poll."
    + " If a poll sees a completed task as incomplete again, the source emits the task again when a later poll sees it complete."
    + " A task that is reopened and completed again between two polls does not emit a new event."
    + " [See the documentation](https://docs.taskade.com/developers/comprehensive-api-guide/projects/get-project-tasks)",
  version: "0.0.1",
  type: "source",
  dedupe: "unique",
  props: {
    taskade,
    db: "$.service.db",
    timer: {
      type: "$.interface.timer",
      default: {
        intervalSeconds: DEFAULT_POLLING_SOURCE_TIMER_INTERVAL,
      },
    },
    projectId: {
      propDefinition: [
        taskade,
        "projectId",
      ],
    },
  },
  hooks: {
    async deploy() {
      const tasks = await this.getTasks();
      const completedIds = {};
      const completionCounts = {};
      for (const task of tasks) {
        if (task.completed) {
          completedIds[task.id] = true;
          completionCounts[task.id] = 1;
        }
      }
      this._setState(completedIds, completionCounts);
    },
  },
  methods: {
    _getState() {
      return this.db.get("state") || {
        completedIds: {},
        completionCounts: {},
      };
    },
    _setState(completedIds, completionCounts) {
      // One write keeps both maps in step.
      this.db.set("state", {
        completedIds,
        completionCounts,
      });
    },
    async getTasks() {
      const tasks = [];
      const items = this.taskade.paginate({
        resourceFn: this.taskade.listTasks,
        args: {
          projectId: this.projectId,
          params: {
            limit: 1000,
          },
        },
        resourceType: "items",
      });
      for await (const item of items) {
        tasks.push(item);
      }
      return tasks;
    },
    generateMeta(task, completionCount) {
      // The ID depends only on the task and on how many completions of the
      // task the source saw. A retry of the same poll gives the same ID.
      return {
        id: `${task.id}-${completionCount}`,
        summary: `Task Completed: ${task.text || task.id}`,
        ts: Date.now(),
      };
    },
  },
  async run() {
    const tasks = await this.getTasks();
    const {
      completedIds: previousIds, completionCounts: previousCounts,
    } = this._getState();
    const completedIds = {};
    const completionCounts = {};
    for (const task of tasks) {
      const count = previousCounts[task.id] || 0;
      if (!task.completed) {
        if (count) {
          completionCounts[task.id] = count;
        }
        continue;
      }
      completedIds[task.id] = true;
      if (previousIds[task.id]) {
        completionCounts[task.id] = count;
        continue;
      }
      completionCounts[task.id] = count + 1;
      this.$emit(task, this.generateMeta(task, count + 1));
    }
    this._setState(completedIds, completionCounts);
  },
  sampleEmit,
};
