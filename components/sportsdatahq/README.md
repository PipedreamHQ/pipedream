# Overview

SportsDataHQ is one sports data API for the NHL, NFL, NBA, MLB, soccer, tennis, golf, MMA and cricket: schedules, standings, game and player stats, play-by-play and ratings. This app calls the REST API with your API key. A free key (no card) is available at https://app.sportsdatahq.com/signup.

# Example Use Cases

- **Daily schedule to Slack**: run Get Schedule each morning and post the day's games to a channel.
- **Standings to a spreadsheet**: run Get Standings on a schedule and append the rows to Google Sheets.
- **Player lookup in a workflow**: use Search Players to resolve a name to a player ID, then Run Tool to fetch that player's stats.

# Getting Started

Create an API key in your SportsDataHQ account and paste it into the Pipedream account connection. Credits per call vary by tool and are listed in the docs at https://sportsdatahq.com/docs.
