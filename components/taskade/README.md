# Overview

Taskade is an AI-native workspace. Taskade Genesis turns one prompt into a live, hosted app with AI agents and automations. With the Taskade API on Pipedream, a workflow can list workspaces, folders, projects, project members, tasks and AI agents. It can create projects and tasks, update, complete or delete tasks, assign people, set due dates and send prompts to Taskade AI agents. A source can start a workflow when a task is created or completed. You can connect these steps to the other apps on Pipedream.

# Example Use Cases

- **Turn form answers into tasks**: When a new form answer arrives, create a task in a Taskade project with **Create Task**, assign it with **Assign Task** and give it a due date with **Set Task Due Date**.

- **Report completed work**: Use the **New Completed Task** source to post a message in a Slack channel each time a task in a Taskade project is marked complete.

- **Ask an AI agent from a workflow**: Send the text of a new support ticket to a Taskade AI agent with **Prompt Agent**, and add the reply of the agent to the ticket as a draft answer.

# Getting Started

1. Connect your Taskade account. Pipedream opens a Taskade sign-in page, and you approve the access.
2. Run **List Workspaces** and **List Folders** to find the IDs that the other steps use. The `Home` folder of a workspace has the same ID as the workspace.
3. Run **List Projects** to find the ID of a project in a folder, and **List Tasks** to find the ID of a task in a project.

# Troubleshooting

- **The Project ID list is incomplete**: The list shows the projects that you opened in Taskade. To find any project in a folder, run **List Projects**.
- **A step fails with HTTP 429**: The Taskade API accepts 40 requests in 60 seconds from each IP address. Wait for the number of seconds in the `Retry-After` response header, then run the step again.
- **Prompt Agent fails for a plan or credit reason**: Each prompt uses AI credits of the workspace plan. Make sure that the workspace has AI credits left.
