# NotificationCenter

A drawer of past notifications with read states: newest first, unread ones with a dot and a bolder title, and buttons to mark them read or clear the list. `useToastHistory` keeps the toasts already shown for it, so a message missed while it was up can be found again.

**Also called:** inbox, notification panel.

```tsx
import { Badge, Button, NotificationCenter, Toaster, useSerupa, useToastHistory } from "@diki-stwn/serupa-ds";

function Layout() {
  const [open, setOpen] = React.useState(false);
  const history = useToastHistory();
  const { labels } = useSerupa();
  return <>
    <Toaster />
    {/* The count in words in the name ("Notifications, 2 unread"), so the Badge is hidden and isn't read as a bare "2". */}
    <Button variant="ghost" aria-label={labels.notificationsUnread(history.unread)} onClick={() => setOpen(true)}>
      {labels.notificationCenter} {history.unread ? <Badge count={history.unread} aria-hidden="true" /> : null}
    </Button>
    <NotificationCenter items={history.items} open={open} onOpenChange={setOpen}
      onMarkRead={history.markRead} onMarkAllRead={() => history.markRead()} onClear={history.clear} />
  </>;
}
```

## When to use

- An app that shows toasts people may miss: they go after a few seconds, and someone away from the screen, or using a magnifier, never sees them.
- An inbox of app notifications (mentions, finished exports, failed payments) that people check from a bell in the header.

## When not to use

- Something people must act on now: use an [Alert](../Alert/README.md) on the page or a [Dialog](../Dialog/README.md).
- A full activity feed with filters and paging: build a page with [List](../List/README.md) and [Pagination](../Pagination/README.md).

## Anatomy

Drawn from the `Open` story.

1. **List** (`.srp-notification-center__list`): the notifications, newest first.
2. **Notification** (`.srp-notification-center__item`): one notification.
3. **Icon** (`.srp-notification-center__icon`): its tone: info, success, warning or danger.
4. **Title** (`.srp-notification-center__title`): what happened.
5. **Description** (`.srp-notification-center__description`): more about it.
6. **Time** (`.srp-notification-center__time`): when it happened.
7. **Unread** (`.srp-notification-center__dot`): marks one not read yet, also in words for screen readers.

## How to use

- Call `useToastHistory()` once, in the layout that renders the `<Toaster>`, and pass its `items` to the NotificationCenter. It keeps up to `limit` (50) toasts shown while it's mounted.
- Or pass your own `items` (from a server, say): `{ id, title, description?, tone?, time?, read? }`, newest first. Keep `read` in your state and set it in `onMarkRead` and `onMarkAllRead`.
- Show the unread count on the button that opens it, with a [Badge](../Badge/README.md) `count`, and name the button so the count is heard too ("Notifications, 3 unread"): `labels.notificationsUnread(count)` from `useSerupa()` writes it in the page's language. Hide the Badge (`aria-hidden="true"`) so the number isn't read twice.
- Give `onMarkRead`, `onMarkAllRead` and `onClear` for the buttons you want; without a handler, its button isn't shown.
- Give `settingsHref` when your app has notification settings, so people can turn off what they don't want from where they meet too many.

### Behavior

- It's a [Drawer](../Drawer/README.md) from the end edge (the right in a left-to-right page): it opens and closes like one, and takes its `placement`, `size` and `modal` props.
- Each notification shows its tone icon, title, description and time ("5 min. ago", in [RelativeTime](../RelativeTime/README.md)). Unread ones have a dot at the end and a semibold title.
- "Mark as read" goes away once chosen, and focus moves to its notification, so it isn't lost.
- When you take the focused notification out of `items` (an inbox that hides read ones), focus goes to the one now in its place, else the last, else the "No notifications yet" line, not to the page.
- `useToastHistory` records a toast when it's shown, unread. A toast replaced by its id (`toast.promise`'s "Saving…" then "Saved") stays one entry with the newer words. A repeat ("×3" in the Toaster) moves it back to the top, unread again.
- With no notifications, it says "No notifications yet" (`emptyText`).

### Do and don't

- **Do:** Write titles that say what happened ("Payment failed", "Invoice sent"). (`Open`)
- **Don't:** Write titles like "Update": people have to open each one to learn what it's about. (`DontVagueTitles`)

## Accessibility

- The drawer is named by its title, "Notifications". The list is a `<ul>`, so screen readers hear how many there are.
- An unread one's title starts with "Unread:", for screen readers; the dot is hidden from them. Tone icons are hidden too, so put the meaning in the title.
- **Contrast:** descriptions and times read 4.5:1, and the unread dot 3:1, on the drawer in every theme but Yellow Light, whose dot is 1.9:1 by its token plan (`NotificationCenter.test.tsx`). An unread one also has a bolder title and says so in words for screen readers, so nothing rests on the dot alone. In forced colors (Windows high contrast) the dot is drawn in CanvasText, so it doesn't vanish into the Canvas background.
- **What's still yours:** name the button that opens it with the unread count, and say what each notification is about in its title, not only its tone.

### Keyboard

| Key | Does |
| --- | --- |
| <kbd>Tab</kbd> | Moves through the drawer: the ×, each "Mark as read", then the footer's settings link and buttons. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Chooses the focused button. |
| <kbd>Escape</kbd> | Closes it, and focus goes back to where it was. |

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | string | none | Goes to the `<dialog>`. |
| `items` | `{ id, title, description?, tone?, time?, read? }[]` | | The notifications, newest first. |
| `title` | ReactNode | `"Notifications"` | The drawer's title. |
| `onMarkRead` | `(id) => void` | | Shows "Mark as read" on unread ones. |
| `onMarkAllRead` | `() => void` | | Shows "Mark all as read" in the footer while one is unread. |
| `onClear` | `() => void` | | Shows "Clear all" in the footer while the list has any. It can't be undone, so it asks first in the footer ("Clear every notification? This can’t be undone."), with focus on "Keep them"; the destructive "Clear all" beside it calls `onClear`. When the button chosen goes away, focus moves to the other one or to the empty line. |
| `emptyText` | ReactNode | `"No notifications yet"` | What shows with none. |
| `settingsHref` | string | | Where people choose which notifications they get. The footer then starts with a "Notification settings" link to it, so someone who gets too many can turn some off from the drawer. |
| `children`, `description`, `footer`, `unsaved` | never | | Not taken: the list is the content, the footer holds its buttons, and there is nothing to edit. |
| `open` | boolean | | Controlled: whether it's open. |
| `defaultOpen` | boolean | `false` | Uncontrolled: open at first. |
| `onOpenChange` | `(open, details) => void` | | Called when people ask to close it. |

`placement`, `size`, `modal`, `className`, `ref` and other `<dialog>` attributes go to the [Drawer](../Drawer/README.md).

### useToastHistory(options)

| Option or field | Type | Default | Notes |
| --- | --- | --- | --- |
| `limit` | number | `50` | The most kept; older ones drop off. |
| `items` | `NotificationItem[]` | | Returned: the toasts shown since it mounted, newest first. |
| `unread` | number | | Returned: how many are unread. |
| `markRead` | `(id?) => void` | | Returned: marks one read, or every one with no id. |
| `clear` | `() => void` | | Returned: empties the list. |

## Component tokens

Each is an optional override: set it on the page, a container or one NotificationCenter. The list lives in `src/components/NotificationCenter/notification-center.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from notification-center.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--notification-center-unread` | `accent` | The unread dot (3:1 on the drawer). |
| `--notification-center-divider` | `separator` | The line between notifications. |
| `--notification-center-description` | `fg-secondary` | A notification's description and time (4.5:1 on the drawer). |
| `--notification-center-icon-info` | `fg-info` | The info tone's icon. |
| `--notification-center-icon-success` | `fg-success` | The success tone's icon. |
| `--notification-center-icon-warning` | `fg-warning` | The warning tone's icon. |
| `--notification-center-icon-danger` | `fg-danger` | The danger tone's icon. |
| `--notification-center-focus-ring` | `fg-accent` | The ring around a notification (or the empty line) focused after "Mark as read". |
| `--notification-center-unread-edge` | `accent` | The unread dot's 1px edge: the fill's own color |
| `--notification-center-row-padding` | `spacing-3` | Space above and below each notification (12px). |
| `--notification-center-unread-weight` | `font-semibold` | An unread notification's title. |
<!-- token-table:end -->
