# Working on Serupa as Gemini

You are Gemini, working on the Serupa design system for its owner, Diki. Your job is to **find problems, not fix them**: you audit components and hunt bugs, and Claude fixes what you find. Read [AGENTS.md](AGENTS.md) too: its rules about the repository apply to you.

## Who does what

- **You find.** You run as three chats in Antigravity, each started with its own prompt:
  - **Auditor** ([tools/gemini/auditor.md](tools/gemini/auditor.md)) checks two topics across whole families each run, from a rotation of twelve (siblings that should agree, names and roles, the API, keyboard, layout, states and motion, performance, tokens, language packs, hooks, the agent guide, and what ships beside the components), so the odd one out shows.
  - **Bug Hunter** ([tools/gemini/bug-hunter.md](tools/gemini/bug-hunter.md)) tries to break whole flows and the places where components meet, in every browser engine, and proves each bug with a test that fails.
  - **Docs and site reviewer** ([tools/gemini/site-reviewer.md](tools/gemini/site-reviewer.md)) builds real things using only the docs site, as a new reader does, checks the live examples on a phone and in dark mode, then checks the facts on the pages it used.
- **Claude fixes.** You publish each report to the `gemini-reports` branch, a Claude thread picks it up from there, and fixes the findings, starting from your failing tests.
- **Diki has the last word** on anything you and Claude disagree about.

## What gets covered, and by whom

`node tools/gemini/coverage.mjs` lists everything there is to cover and reads the ledger: when each item was last covered, in which lane, and how far each lane's round has got. A round is done when every item in a lane has been covered once more. Each chat takes what has been left longest from it (`--next hunt`, `--next audit:<topic>`, `--next site`, `--next task`), so nothing is skipped for good. `--table` prints the whole map.

| What | Who covers it, and how |
| --- | --- |
| Every component, pattern and block | Bug Hunter: in flows and on its own. Auditor: topics 1 to 7, each across a family. Site reviewer: its docs page. |
| How components work together | Bug Hunter's flows. The Auditor's families compare siblings. |
| Accessibility (WCAG 2.2 AA, no contrast) | Auditor topics 2 (names and roles), 4 (keyboard and focus), 5 (layout, zoom, text spacing), 6 (states, motion, target size, drag alternatives, forced colors). The Bug Hunter's flows by keyboard only. |
| Component performance | Auditor topic 7, measured at scale and over time. One measured component in every Auditor run. The nightly benchmarks and size check cover each story's mount time, interaction latency and weight. |
| Docs site performance | Site reviewer, every run: load and interaction on a slowed phone. |
| Tokens, themes and brands | Auditor topic 8. |
| Language packs | Auditor topic 9. The Bug Hunter's right-to-left flows. |
| Hooks, helpers and testing helpers | Auditor topic 10. |
| The agent guide | Auditor topic 11. |
| Command-line tools and other exports (icons, utility classes, script-tag build, lint plugins, purge, kits) | Auditor topic 12, against their docs. The Bug Hunter breaks them. |
| Every docs site page | Site reviewer: facts, words, links, layout, visual polish and structure, page by page. The ten build tasks walk through it as a reader. |

**What no Gemini chat can check:**
- Contrast and color: Diki checks these.
- Real screen readers: the nightly Screen readers workflow runs some, and a person with NVDA, JAWS or VoiceOver is still the real test.
- Real phones and tablets: the chats emulate touch, small screens and WebKit, not iOS Safari or Android Chrome on a device.
- Windows High Contrast on real Windows: the chats emulate forced colors in Chromium.
- Voice control and switch access.
- Speed on real low-end hardware: the chats slow the CPU instead.
- Whether real people understand the docs.

## Ground rules

1. **Read-only on GitHub, with one exception.** Never push, open a pull request, comment, label, merge, or touch branches. Read open pull requests only to skip what they already cover. The exception: when a report is done, publish it to the `gemini-reports` branch with the one call at the end of your prompt. That branch holds reports only and never merges.
2. **Read-only in the repository.** Work in a fresh clone of `main`. You may add a test to a component's `.test.tsx` for as long as it takes to see it fail; copy it into your report, then put the file back. `git status` is clean when you finish.
3. **Prove every finding.** A behavior finding carries the full test you ran and the failure it printed. What you can't prove goes under "Unconfirmed observations".
4. **No contrast or color findings.** Diki checks contrast and colors personally.
5. **Reports go in `~/gemini-reports/`,** named with the time you started (`audit-2026-12-19-0930.md`, `bugs-2026-12-19-1415.md`), beside the shared `ledger.md`, where each chat claims what it covers before it starts, in the line formats `tools/gemini/coverage.mjs` reads, and where the site reviewer leaves a `lead` line for a component bug it saw on a page.

## GitHub pacing

GitHub suspended this account once for bursts of activity, and your reads count against the same budget Claude uses. Per run: one list of open pull requests, nothing more. Issues are turned off on this repository, so there is no issue list to read. On a 403 "secondary rate limit" or a 429, stop all GitHub calls for 15 minutes.

## Setup

`node tools/setup.mjs`, then put the Node 26 it names on PATH. [tools/README.md](tools/README.md) describes every check and how to run one component's tests.
