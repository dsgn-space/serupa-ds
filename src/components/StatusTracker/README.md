# StatusTracker

A strip of bars, one a day, for uptime or a job's history: up, degraded, down or no data. Each day can be reached by keyboard or pointer and is said in words ("Sep 25, 2026: Down. Outage, 42 minutes"), and a summary line sums it up ("96.5% uptime, 3 incidents in 90 days").

**Also called:** uptime bar, uptime tracker, status page bar.

```jsx
import { StatusTracker } from '@diki-stwn/serupa-ds';

<StatusTracker label="API" days={[
  { date: "2026-11-04", state: "up" },
  { date: "2026-11-05", state: "degraded", note: "Slow responses" },
  { date: "2026-11-06", state: "down", note: "Outage, 42 minutes" },
]} />

<StatusTracker label="Nightly build" days={runs} summary={`Last failure ${lastFailure}`} legend={false} />
```

## When to use

- A status page or a service's detail page: how it has done over the last 30 or 90 days.
- The history of a scheduled job, a check or a backup, one bar a run.

## When not to use

- A value over time: use a [Sparkline](../Sparkline/README.md) or a [Chart](../Chart/README.md).
- Only the state right now: a [Badge](../Badge/README.md) with a dot says it.
- A list of incidents people read: use a [Timeline](../Timeline/README.md).

## Anatomy

Drawn from the `Playground` story.

1. **Day** (`.srp-status-tracker__day`): one bar, as tall as the strip, in its state's color. No data is a light fill.
2. **Caption** (`.srp-status-tracker__caption`): the focused or pointed day in words. While it's shown, the other bars fade, for a day without data too.
3. **Summary** (`.srp-status-tracker__summary`): the share of days up and the number of incidents, or your own line.
4. **Legend** (`.srp-status-tracker__legend`): the four states with their colors.

## How to use

- Give days oldest first, one entry for each day in the range, with `state: "none"` for days without data so the strip's length stays true.
- Add a `note` to each bad day: what happened and for how long. It's said with the day.
- The summary counts degraded and down days as incidents, and the share of days up among the days with data. Pass `summary` for your own measure (minutes of downtime, say), or `null` for none.
- With more days than fit, the strip scrolls sideways in its own box, starting at the latest day.
- By touch, a tap shows a day, and a finger slid along the strip shows each day it passes; the one it's let go on stays in the caption until a tap elsewhere or Escape. Up and down still scrolls the page. On a strip that scrolls sideways, a swipe scrolls it, and a finger held still for a moment slides along the days instead.

### Do and don't

- **Do:** Give the days without data `state: "none"`, so they show as unknown. (`ThirtyDays`)
- **Don't:** Count them as up: the strip and the share then claim uptime nobody measured. (`DontGuessUp`)

## Accessibility

- **Role and name:** the strip is a list named by `label`; each day is an item named with its date, its state in words and its note. Each state also has its own shape in forced colors and with more contrast.
- **Keyboard:** the strip is one tab stop, on the latest day; see the table.
- **Contrast:** the up, degraded and down bars keep 3:1 against the page (a day without data is the light `fill` fill, as Switch's track is), the caption 4.5:1, the summary and legend 4.5:1, in every theme (`StatusTracker.test.tsx`). The day's state is always in words too: in the caption, in the day's name and in the legend. When a person asks for more contrast, or in forced-colors mode (where the bars take the system's text color), degraded is also striped and down half as tall.
- **What's still yours:** a `label` that says what is tracked, and notes that say what happened.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | To the latest day (one stop for the strip) |
| ← → | The day before or after (mirrored right to left) |
| Home, End | The first or latest day |
| Escape | Hides the caption |

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `days` | `StatusDay[]` | | `{ date, state, note? }`, oldest first; `date` a Date or "yyyy-mm-dd", `state` `'up'`, `'degraded'`, `'down'` or `'none'` |
| `label` | `string` | | What it tracks; names the strip |
| `summary` | `ReactNode \| null` | worked out | The line under the strip; `null` for none |
| `legend` | `boolean` | `true` | The key to the four states |
| `id` | `string` | | Goes to the root `<div>`. |

It takes no `children`.

`className`, `ref` and other props go to the root `<div>`.

## Component tokens

Each is an optional override: set it on the page, a container or one StatusTracker. The list lives in `src/components/StatusTracker/status-tracker.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from status-tracker.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--status-tracker-up` | `success` | An up day's bar (3:1 on the page). |
| `--status-tracker-degraded` | `warning` | A degraded day (3:1). |
| `--status-tracker-down` | `danger` | A down day's bar (3:1). |
| `--status-tracker-none` | `fill` | A day without data: the sunken control fill Switch's track has, a fill so a thin bar still shows (the legend and the day's name say it, so it needn't be 3:1). |
| `--status-tracker-none-shown` | `fg-tertiary` | A day without data while it's shown: a step darker, or lighter in dark mode. |
| `--status-tracker-text` | `fg` | The caption (4.5:1). |
| `--status-tracker-muted` | `fg-secondary` | The summary and legend (4.5:1). |
| `--status-tracker-focus-ring` | `fg-accent` | The 1px ring around the focused day (2px with more contrast). |
| `--status-tracker-fade` | `0.3` | How strongly the other days show while one is shown. |
| `--status-tracker-radius` | `rounded-xs` | A bar's corners (2px). |
| `--status-tracker-gap` | `spacing-0.5` | Space between bars (2px). |
| `--status-tracker-height` | `spacing-8` | The bars' height (32px). |
<!-- token-table:end -->
