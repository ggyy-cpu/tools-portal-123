# CLAUDE.md

## Tech Stack

- Plain HTML, CSS, and JavaScript only.
- No frameworks and no build step.

## Project Structure

Update this list as files are added.

- `CLAUDE.md`: this file, at the top level
- `index.html`: the homepage, with one card per tool
- `css/style.css`: styles and theme colors shared by every page (the "Color bands" design)
- `fonts/`: the Archivo font and its license
- `js/theme.js`: the light/dark theme button, used by every page
- `tools/`: one folder per tool, each with its own `index.html`
  - `resistor-color-code/`: the first tool, with its own `style.css` and `tool.js`

## Key Requirements

1. Every page must be responsive and work on desktop, tablet, and phone.
2. Users can toggle between a light and a dark theme. The default is the light theme.
3. Text must stay easy to read, with good contrast, in both the light and the dark theme.

## Feature Plan

A web portal where students try out small electronics tools.

### Portal structure

- **Homepage** (`index.html`): a short welcome and one card per tool.
- **Opening a tool:** clicking a card opens that tool's own page.
- **Getting back:** every tool page has a link to the homepage at the top.
- **Adding a tool later:** create a folder for it in `tools/`, then add its card to the homepage.

### Phases

**Phase 1: the portal plus its first tool**
- [x] Portal: homepage, light/dark theme button, and a placeholder tool card that opens and closes.
- [x] First tool: resistor color codes, replacing the placeholder.
  - In: the band colors of a 4-band or 5-band resistor.
  - Out: its resistance, tolerance, and lowest and highest value, with a drawing and the steps explained simply.

**Phase 2: more tools** (not decided yet)
- Add electronics tools one at a time. Ask which one before starting.

**Phase 3: finding tools easily** (only if needed)
- Once there are many tools, group them by topic or add a search box to the homepage.

## Rules for Claude

- Explain technical terms in plain language.
- Ask before making big changes.
- Ask rather than guess when something is unclear.
- When a `.css` or `.js` file changes, raise the number after `?v=` in every page that links to it. Otherwise browsers may keep using their old saved copy.
