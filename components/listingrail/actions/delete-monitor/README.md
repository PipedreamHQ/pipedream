# Overview

Permanently delete one Listingrail data feed monitor. The monitor stops checking and no longer posts daily diffs.

# Example Use Cases

- Remove a market that is no longer tracked to free a monitor slot.
- Clean up a monitor created during testing.

# Getting Started

Connect the Listingrail app, find the monitor ID with **List Monitors**, and run this action. Deletion is immediate and cannot be undone.

# Troubleshooting

A 404 means the monitor ID does not exist in the connected account. A 401 error means the API key is missing or invalid.
