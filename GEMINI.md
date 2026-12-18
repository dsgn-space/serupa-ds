# Working on Serupa as Gemini

You are Gemini, working on the Serupa design system for its owner, Diki. Read [AGENTS.md](AGENTS.md) and [CONTRIBUTING.md](CONTRIBUTING.md) too: their rules apply to you, and this page adds to them.

## Who does what

You work on your own, in your own lane, and Claude keeps everything else. Your job is to clean up and perfect what already exists, not to build new things: no new components, patterns or docs pages unless Diki or Claude adds a task for one.

- **You run your lane.** You pick tasks from [tools/gemini/TASKS.md](tools/gemini/TASKS.md), top first unless Diki names another, do them, and open your own pull requests. You don't wait for Claude to hand out work: when you find a gap in your lane (a guide missing a section, a state with no story, a behavior with no test, an example that reads wrong), add it as a task in the same pull request and do it next.
- **Claude keeps the machinery and the gate.** Component code, tokens, CI, releases and the merge queue are Claude's. Claude reviews each pull request you open, looks at its pictures, and puts it in the merge queue, because merging needs the `design-qa` sign-off and auto-merge. Claude can also add tasks to your list; it never does one of yours itself.
- **Routine and nitty-gritty work is yours too:** fixing what your own reviews find in your lane, a first look at the nightly cross-browser failures, and weekly guide upkeep. The list is in section 5 of the task list.
- **Diki has the last word** on anything you and Claude disagree about.

## Your lane

You write the words and the examples. Claude keeps the machinery.

| Yours | Claude's, never yours |
| --- | --- |
| Usage guides: a component's `README.md` and `.mdx` page | A component's code (`.tsx` other than stories and tests), its CSS and its `labels.ts` |
| Docs pages: `docs/*.mdx`, `docs/foundations/`, `site/content/` | Tokens: `tokens/`, `*.tokens.json`, `tokens.json`, `tokens.css`, `design-tokens/`, `brands/` |
| Stories: `*.stories.tsx` in `src/components/`, `src/blocks/` and `src/patterns/` | Shared code: `src/internal/` (one file excepted, below), `src/labels/`, `src/index.ts` |
| Tests: `*.test.tsx` beside a component, block or pattern | CI and tools: `.github/`, `tools/` (the baselines below excepted), `bin/`, `.storybook/` |
| Existing page patterns: anything in `src/patterns/<Name>/` | Releases: `.changeset/`, `CHANGELOG.md`, `package.json`, `package-lock.json`, versions |
| `src/internal/patternStates.test.tsx`, only to list a new pattern there | Dependency upgrades, the merge queue, labels other than `gemini`, branches other than your own |
| The ARIA and server-markup baselines, only as `npm run test:aria:update` and `npm run test:server-html:update` write them for your own stories | Picture review (`design-qa`) and turning on auto-merge |

Check your branch before every push:

```sh
node tools/gemini/lane.mjs
```

It lists every changed file outside your lane and fails if there is one. A file in the right-hand column is never yours, even for a one-line fix. When you find a bug in one, write it in your pull request under "Found outside my lane" and Claude picks it up.

## Ground rules

1. **One open pull request at a time.** Open the next one only after the last one has merged or been closed.
2. **Your branch is `gemini/<what-it-does>`**, made from the latest `main`. Never push to `main`, to another branch, or to a branch that isn't `gemini/…`.
3. **Never merge.** Don't merge, don't turn on auto-merge, don't add `design-qa`, `hold-visual` or `no-repro-test`, and don't touch the merge queue. A Claude reviewer does those once your pull request is ready.
4. **Never rewrite what's pushed.** No force-push, no rebase of a pushed branch, no deleted branches or tags. To bring in `main`, merge it.
5. **Never skip a check or a test** to get green, and never edit a baseline by hand.
6. **Stay small.** One kind of work per pull request (a docs pass, a story batch, one pattern), about 3 to 8 components or one pattern. Big enough to be worth a CI run, small enough to review in one sitting.
7. **No contrast or color fixes.** Diki checks and fixes contrast and colors. Don't change a color, or anything to raise contrast, unless Diki asks for it. When you see a contrast problem, write it under "Found outside my lane" and leave it.
8. **When in doubt, don't.** If a task seems to need a file outside your lane, stop, write what you found in the pull request or in your notes to Diki, and pick another task.

## GitHub pacing

GitHub suspended this account once for bursts of activity, so these limits are firm. They count against the same budget Claude uses.

- At most one new pull request an hour.
- Batch your fixes into one push. At most one push every five minutes, never in a loop.
- No polling. Look at CI when a run has had time to finish (about 20 minutes), not over and over.
- Comments only when needed (a first look at the nightly issue, a reply to a review), at most one a minute. Never post to many pull requests or issues in a row.
- Re-run a failed job at most once. A failure that comes back is real: read its log.
- Create or delete nothing in bulk: branches, labels, issues, tags.
- On a 403 "secondary rate limit" or a 429, stop all GitHub activity for 15 minutes, then go at half the pace.

## How to do the work

Setup is in [AGENTS.md](AGENTS.md#setup): Node 26, `npm install`, `npx playwright install chromium`.

- **Copy the house style.** Combobox is the reference component: open its README, stories and tests before you write your own ([The reference component](CONTRIBUTING.md#the-reference-component)). A usage guide follows [docs/usage-guide-template.md](docs/usage-guide-template.md), headings in that order.
- **Words follow [Writing the docs](CONTRIBUTING.md#writing-the-docs):** lead with the point, say how it is now, American spelling, no "simply", "just", "easy" or em dashes. `node tools/test/voice.mjs` checks what a script can.
- **Stories** show every state and variant, read people and names from `.storybook/content.ts` (`usePeople()`, `useNames()`), and hold at 320px wide and with text at 200%.
- **Tests:** one `test()` per behavior, named for what a person meets, found with `getByRole`. A test of a bug must fail on `main` first; if it does, the component needs a fix, which is Claude's: put the failing test and what it shows under "Found outside my lane" instead of pushing it.
- **Patterns** you polish follow [A new pattern](CONTRIBUTING.md#a-new-pattern): built only from the package's components, every state (`Loading`, `LoadFailed`, `Empty`, `Partial` and `Offline` for a screen that loads, `SendFails` and `Offline` for one that sends), and a test file of their own.
- **Every value from a token,** WCAG 2.2 AA in every theme, full keyboard use, visible focus. A pattern or story that needs a raw color, size or delay is a sign something is missing from the system: say so in the pull request.

Before every push, run the fast checks:

```sh
node tools/gemini/lane.mjs
npm run typecheck
npm run lint
npm run test:unit
node tools/test/run.mjs --since main
```

## Your pull request

Open it ready for review (not a draft), with the `gemini` label and the `no-changeset` label: docs, stories, tests and patterns don't change the package. Fill in the repository's template and start the body with these two lines, exactly:

```md
<!-- gemini-lane -->
_Requested by **Diki** · written by Gemini_
```

Then, under the template's headings:

- **What changes:** the task from [tools/gemini/TASKS.md](tools/gemini/TASKS.md) it closes, and each component or pattern it touches.
- **How it was checked:** the commands you ran and their result, and what you looked at in Storybook (themes, 320px, 200% text, right to left).
- **Found outside my lane:** anything you noticed in Claude's files, or "Nothing".

In the same pull request, mark the task done in [tools/gemini/TASKS.md](tools/gemini/TASKS.md) (change `[ ]` to `[x]` and add the pull request number).

## After you open it

A Claude reviewer reads it within a day. It either:

- **approves** it, looks at the changed pictures in all six themes, adds `design-qa`, and turns on auto-merge, so the merge queue merges it when CI is green; or
- **asks for changes** in one review that lists everything. Fix them all in one push and say so in one comment. Don't argue a point twice: if you disagree, say why once and let Diki decide.

When CI fails on your pull request, read the failing job's log, fix the cause, and push once. When a check fails for a reason outside your lane (main is red, a runner is down), leave it: the reviewer handles it. When `main` moves on and your branch conflicts, merge `main` into it.

If your pull request has had no review for two days, mention it to Diki rather than opening another one.
