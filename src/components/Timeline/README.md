# Timeline

An ordered list of events, each with a marker on a line that joins them, a title, a time and optional content. Use it for activity feeds, order history and audit logs, so people can see what happened and when.

**Also called:** activity feed, history.

```tsx
import { Timeline, TimelineItem } from "@diki-stwn/serupa-ds";

<Timeline aria-label="Order history">
  <TimelineItem title="Order placed" time="12 Mar, 09:14" dateTime="2026-03-12T09:14" tone="primary" icon="shopping_cart">
    Two items, paid by card.
  </TimelineItem>
  <TimelineItem title="Payment confirmed" time="12 Mar, 09:15" tone="success" icon="check" />
  <TimelineItem title="Out for delivery" time="15 Mar, 08:02" />
</Timeline>

// milestones along a line, scrolling sideways in its own box; down a line again under 480px
<Timeline orientation="horizontal" stackWhenNarrow aria-label="Order tracking">…</Timeline>
```

## When to use

- A record of events in order: an order's progress, a ticket's history, the changes to a document.
- An activity feed, where each event has a time and maybe a little more to say.

## When not to use

- Steps someone still has to work through, with a current one: use [Stepper](../Stepper/README.md).
- Rows to sort, filter or compare: use [Table](../Table/README.md).
- A plain list without times: use a [List](../List/README.md), or [Sidebar](../Sidebar/README.md) for navigation.

## Anatomy

Drawn from the `Alternate` story.

1. **Rail** (`.srp-timeline__rail`): the line the events hang on, in the order you give them.
2. **Event** (`.srp-timeline__item`): one thing that happened.
3. **Marker** (`.srp-timeline__marker`): a dot or an icon on the rail, in the event's tone.
4. **Time** (`.srp-timeline__time`): when it happened.
5. **Title** (`.srp-timeline__title`): what happened.
6. **Body** (`.srp-timeline__body`): more about it.

## How to use

- Keep one order, oldest first or newest first, and say which if it isn't obvious.
- Put the status in the title ("Delivery delayed"), not only in the marker's color.
- Give `dateTime` a machine-readable value whenever `time` is relative or shortened ("2 hours ago"), so the moment stays exact. Without `dateTime` the time is a plain `<span>`: a `<time>` needs a value machines can read.
- Use icons for a few kinds of event that people learn to scan for; dots are enough otherwise. Pick an outlined icon over one that is itself a filled disc (`schedule`, `info`), which would read as a white dot on its circle.
- `align="alternate"` suits a wide page with short entries. Below 768px it falls back to one side.
- `orientation="horizontal"` suits a few milestones with short titles: order tracking, a project's phases. Each event is 192px wide (wider when there's room), and past the width it has the timeline scrolls sideways in its own box, so the page never does. Set `stackWhenNarrow` to show the events down a line when its box is under 480px wide, as on a phone, instead of scrolling. A long history of events reads better vertical.

### Loading and failed

- **Loading:** show three or so events with a [Skeleton](../Skeleton/README.md) for each title (`size="lg"`, half the width) and time (`size="md"`, `w-24`), and `aria-busy` on the list. Each skeleton line is as tall as a line of its text, so the events keep their height when the history arrives. Give the first Skeleton a `label` ("Loading history") and the others `label=""`: a screen reader hears the wait once, after the skeleton's delay, and a quick load says nothing.
- **Failed:** in place of the list, a danger [Alert](../Alert/README.md) that says what didn't load and offers Retry in `actions`. It's `role="alert"`, so the failure is heard as it appears. On Retry, go back to loading.

```tsx
{state === 'failed' ? <Alert tone="danger" actions={<Button size="sm" variant="outline" onClick={load}>Retry</Button>}>The order history didn't load.</Alert>
  : state === 'loading' ? (
    <Timeline aria-label="Order history" aria-busy>
      {[0, 1, 2].map((i) => (
        <TimelineItem key={i}
          title={<Skeleton size="lg" className="w-1/2" label={i === 0 ? 'Loading history' : ''} />}
          time={<Skeleton size="md" className="w-24" label="" />} />
      ))}
    </Timeline>
  ) : <Timeline aria-label="Order history">{events.map(…)}</Timeline>}
```

### Do and don't

- **Do:** Put the status in the title: "Delivery delayed". (`DoStatusInTitle`)
- **Don't:** Give every entry a generic title and leave the status to the marker's color. (`DontColorOnly`)

## Accessibility

- **Role and name:** an `<ol>`: screen readers announce a list and how many events it has (with `role="list"`, so Safari does too). Name it with `aria-label` or `aria-labelledby` when the page has more than one list.
- **Keyboard:** nothing in a vertical timeline is focusable. Links and buttons you put in the content keep their own focus. While a horizontal timeline scrolls, its box takes focus, with a focus ring, so arrow keys scroll it (WCAG 2.1.1), and it's a region named by the `aria-label` or `aria-labelledby` you give the Timeline, or by the `timeline` label ("Timeline"). When the events fit, or `stackWhenNarrow` has stacked them, it's no Tab stop, and the name stays on the list.
- **Contrast:** titles and content read 4.5:1 on the page, and times do too, in every theme (`Timeline.test.tsx`). Icons are white on a circle filled with their tone, 3:1 or more, except on the bright warning (2.15:1) and info (2.77:1) fills, an accepted exception: the title says what happened, so nothing rests on the icon alone.
- **Markers:** the marker and line are `aria-hidden`. Color is decoration, so the title has to carry the status. In forced colors, the dots and line draw in the system text color.
- **What's still yours:** a meaningful order, a title for every event, and a `dateTime` when the shown time is relative.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | To a horizontal timeline's box while it scrolls, then to any links or buttons in its events |
| ← → | Scroll a focused horizontal timeline sideways |

## Props

### Timeline

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `align` | `'start' \| 'alternate'` | `'start'` | `'alternate'` puts events on both sides of a centered line from 768px up |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | `'horizontal'` puts events along a line, following the text direction, scrolling sideways in its own box |
| `stackWhenNarrow` | `boolean` | `false` | With `orientation="horizontal"`, shows events down a line when its box is under 480px wide |
| `children` | `TimelineItem`s | | The events, in order |
| `id` | `string` | | Goes to the `<ol>` |

`className`, `ref` and other props go to the `<ol>`. With `orientation="horizontal"`, `className`, `style`, `aria-label` and `aria-labelledby` go to the scrolling box around it (`data-component="timeline"`, `data-orientation="horizontal"`), and the rest still to the `<ol>`.

### TimelineItem

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title` | `ReactNode` | | What happened |
| `time` | `ReactNode` | | When, as people read it, in a `<time>` |
| `dateTime` | `string` | | The same moment for machines, on the `<time>` |
| `icon` | an icon name or element | | A light icon in a circle filled with the tone, instead of a dot |
| `tone` | `'neutral' \| 'primary' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'neutral'` | The marker's color |
| `children` | `ReactNode` | | More about the event, below the title and time |

`className`, `ref` and other props go to the `<li>`.

## Component tokens

Each is an optional override: set it on the page, a container or one Timeline. The list lives in `src/components/Timeline/timeline.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from timeline.tokens.json by npm run tokens: edit the descriptions there) -->
**Colors**

| Token | Default | Use |
| --- | --- | --- |
| `--timeline-text` | `fg` | The content's text (4.5:1 on the page). |
| `--timeline-title-color` | `fg` | An event's title. |
| `--timeline-time-color` | `fg-secondary` | An event's time (4.5:1 on the page). |
| `--timeline-line` | `separator` | The line joining the markers. |
| `--timeline-dot-neutral` | `border` | The dot of a neutral event. |
| `--timeline-icon-neutral` | `white` | The icon of a neutral event. |
| `--timeline-icon-bg-neutral` | `zinc-500` | The filled circle behind a neutral event's icon. |
| `--timeline-dot-primary` | `accent` | The dot of a primary event. |
| `--timeline-icon-primary` | `fg-on-accent` | The icon of a primary event. |
| `--timeline-icon-bg-primary` | `accent` | The filled circle behind a primary event's icon. |
| `--timeline-dot-success` | `success` | The dot of a success event. |
| `--timeline-icon-success` | `white` | The icon of a success event. |
| `--timeline-icon-bg-success` | `success` | The filled circle behind a success event's icon. |
| `--timeline-dot-warning` | `warning` | The dot of a warning event. |
| `--timeline-icon-warning` | `white` | The icon of a warning event. White by choice: under 3:1 on this fill. |
| `--timeline-icon-bg-warning` | `warning` | The filled circle behind a warning event's icon. |
| `--timeline-dot-danger` | `danger` | The dot of a danger event. |
| `--timeline-icon-danger` | `white` | The icon of a danger event. |
| `--timeline-icon-bg-danger` | `danger` | The filled circle behind a danger event's icon. |
| `--timeline-dot-info` | `info` | The dot of a info event. |
| `--timeline-icon-info` | `white` | The icon of an info event. White by choice: under 3:1 on this fill. |
| `--timeline-icon-bg-info` | `info` | The filled circle behind an info event's icon. |
| `--timeline-focus-ring` | `fg-accent` | The ring around a horizontal timeline's scrolling box when the keyboard is in it. |
| `--timeline-dot-edge` | `accent` | A primary dot's 1px edge: the fill's own color |

**Border**

| Token | Default | Use |
| --- | --- | --- |
| `--timeline-line-width` | `border-width-2` | The line's width (2px). |

**Spacing**

| Token | Default | Use |
| --- | --- | --- |
| `--timeline-marker-size` | `spacing-6` | The marker's box, and the title's line height (24px). |
| `--timeline-dot-size` | `spacing-2.5` | The dot, when there's no icon (10px). |
| `--timeline-icon-size` | `spacing-4` | An icon in the marker (16px). |
| `--timeline-gap` | `spacing-3` | Between the marker and the body (12px). |
| `--timeline-item-gap` | `spacing-6` | Between one event and the next (24px). |
| `--timeline-item-width` | `spacing-48` | Each event's width in a horizontal timeline (192px); events grow to fill a wider box. |

**Radius**

| Token | Default | Use |
| --- | --- | --- |
| `--timeline-radius` | `radius-inner` | The corners of a horizontal timeline's scrolling box, which its focus ring follows (4px). |
<!-- token-table:end -->
