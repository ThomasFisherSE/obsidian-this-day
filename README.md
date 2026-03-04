# This Day

An [Obsidian](https://obsidian.md) plugin that shows all notes created on the same day as the currently open note.

![Example](example.png)

## Features

- **Command palette action** — trigger "This Day" to see what else you created that day
- **Smart date detection** — reads `created` from frontmatter if available, falls back to file creation time
- **Daily note aware** — when opened from a daily note (`YYYY-MM-DD.md`), uses the filename as the target date
- **Grouped results** — notes and Excalidraw whiteboards shown in separate sections

## Installation

This plugin is not available in the Obsidian community plugin browser. To install manually:

1. Copy `main.js` and `manifest.json` into your vault at `.obsidian/plugins/this-day/`
2. Restart Obsidian
3. Enable **This Day** in Settings → Community Plugins

## Usage

1. Open any note
2. Open the command palette (Ctrl/Cmd + P)
3. Search for "This Day"
4. A modal will show all notes and whiteboards created on the same day
