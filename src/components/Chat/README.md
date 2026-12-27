# Chat

A conversation: messages in a log that stays at the newest one while the reader is there, day dividers, and a composer where Enter sends. Use it for support chats, comments in real time and AI assistants. `Chat` is the scrolling list, `ChatMessage` one message, `ChatDivider` a day line and `ChatComposer` the field under it.

**Also called:** chat window, assistant panel, message thread.

```tsx
import { Chat, ChatMessage, ChatDivider, ChatComposer, Avatar, Attachment } from "@diki-stwn/serupa-ds";

<div style={{ display: "flex", flexDirection: "column", height: 480 }}>
  <Chat aria-label="Conversation with Support" style={{ flex: "auto" }}>
    <ChatDivider date={new Date()} />
    <ChatMessage author="Rina Kusuma" avatar={<Avatar size="sm" name="Rina Kusuma" />} time={new Date()}>
      Hi! How can I help you today?
    </ChatMessage>
    <ChatMessage own status="sending">My invoice shows the wrong address.</ChatMessage>
  </Chat>
  <ChatComposer onSend={(text) => send(text)} />
</div>
```

## When to use

- Two or more people, or a person and an assistant, writing back and forth, newest at the bottom.
- A thread of messages that grows while it's open, where people need to read back without losing their place.

## When not to use

- A list of notifications or events: use [NotificationCenter](../NotificationCenter/README.md) or a [Timeline](../Timeline/README.md).
- Comments under a page that don't arrive live: a [List](../List/README.md) of comments with a [Textarea](../Textarea/README.md) and a button reads better, top to bottom.
- One message to the person: use a [Toast](../Toast/README.md) or an [Alert](../Alert/README.md).

## Anatomy

Drawn from the `Statuses` story.

1. **Log** (`.srp-chat__log`): the scrolling list of messages.
2. **Divider** (`.srp-chat-divider`): the day the next messages were sent.
3. **Message** (`.srp-chat-message`): avatar, then author and time, the bubble, files and status.
4. **Bubble** (`.srp-chat-message__bubble`): what the message says; own messages are tinted and sit at the end.
5. **Status** (`.srp-chat-message__status`): "Sending…", or "Not sent" with "Try again".
6. **Composer** (`.srp-chat-composer`): the field, any actions, and Send (or Stop while a reply streams).

An assistant's reply (the `AgentReply` story) adds these parts:

- **Reasoning** (`.srp-chat-message__reasoning`): "Thought for 12 seconds", closed until the reader opens it.
- **Steps** (`.srp-chat-steps`): the tools it called, each in progress, done or failed.
- **Thinking** (`.srp-chat-message__thinking`): "Thinking…" with a shine, until the first words arrive.
- **Versions** (`.srp-chat-message__branches`): "2 / 3" between previous and next, under a regenerated reply.

An assistant also asks before it acts with a `ChatApproval` card (`.srp-chat-approval`, the `Approval` story), offers Copy, Regenerate and a rating under a reply with `ChatReplyActions` (`.srp-chat-reply-actions`, the `ReplyActions` story), and names its sources with `ChatCitation` chips (`.srp-chat-citation`, the `Citations` story).

While the reader is further up and new messages arrive, a "3 new messages" button (`.srp-chat__jump`) sits at the bottom of the log; it scrolls down and focuses the log.

## How to use

- Give `Chat` a height (a flex child, or `style={{ height }}`): it scrolls inside it. Name it with `aria-label` ("Conversation with Support").
- Give every message and divider a stable `key`, oldest first. Chat uses the keys to tell a new message at the end from earlier ones added at the start.
- When the reader is at the bottom, the conversation follows new messages. When they've scrolled up, it stays put and offers "N new messages".
- For earlier messages, set `hasOlder` and load them in `onLoadOlder`, with `loadingOlder` while they come. Past a few thousand messages, load on request rather than rendering the whole history.
- In a row of messages from the same person, set `hideAuthor` on the second and later ones. The name is still read out.
- Mark the reader's own messages `own`, with `status="sending"` until the server confirms, and `status="failed"` plus `onRetry` when it doesn't.
- Pass files as [Attachment](../Attachment/README.md) elements to `attachments`, on a message or on the composer.

### An assistant's reply

- Set `thinking` on the reply until its text comes. Then grow the text, with `streaming` on the message, and `streaming` plus `onStop` on the composer, until it's done.
- Put the model's reasoning in `reasoning`, with `reasoningTime` in seconds, and the tools it calls in `steps`, each with a stable `id` and a `status`.
- Before it acts (a refund, an email, a command), put a `ChatApproval` in the reply's `attachments`, and set its `status` once the person answers.
- Put sources in the text as `<ChatCitation href index={1} />`, a real link that shows its number and host.
- Under a finished reply, a `ChatReplyActions` row offers Copy, Regenerate and a rating. Leave it off while the reply streams.
- A regenerated reply keeps its versions: pass `branch`, `branches` and `onBranchChange`.

### Do and don't

- **Do:** Put a `ChatDivider` with a `date` where the day changes, so people see when each message was sent. (`DoDateDividers`)
- **Don't:** Run messages from different days together: a reply a day later reads as if it came at once. (`DontNoDividers`)

## Accessibility

- **Role and name:** the conversation is a `log` named by `aria-label`, so screen readers read each new message politely as it's added. A streaming message is `aria-busy` until `streaming` comes off, so it's read once, whole, rather than word by word.
- **Keyboard:** the conversation is a focusable scrolling region (Tab, then arrows or Page Up and Page Down), with a visible focus ring. Tab moves on through its buttons and links, then the composer's field and buttons.
- **Who wrote it:** the author is read before each message, "You" for `own` ones, even with `hideAuthor`. The avatar is hidden from screen readers: the name says who it is.
- **Status:** "Sending…" and "Not sent" are words under the message, not only a color; a failed message also has a danger outline.
- **Send:** an icon button named "Send" (and "Stop"); with nothing to send it's `aria-disabled` rather than removed from the Tab order.
- **Contrast:** message text reads 4.5:1 on both bubbles, and times, dividers and "Not sent" 4.5:1 on the page, in every theme (`Chat.test.tsx`).
- **An assistant at work:** "Thinking…" is a progress bar with that name. Reasoning is a native disclosure (`details`), opened with Enter or Space. Each step says its state in words after its label ("Searched the help center, Done"), not only by its icon. Steps are read with the reply when the log adds it; a step that changes later isn't announced, so say the outcome in the reply.
- **Approval and versions:** a pending `ChatApproval` is a group named by what it will do. The answer is said ("Approved: …"), and focus moves from the pressed button to the record, so it isn't lost. The version buttons are named "Previous response" and "Next response" inside a group named "Response 2 of 3"; a press says where it landed, and at either end the button stays focusable (`aria-disabled`). Each citation's name is its number and source. `ChatReplyActions` is a group named "Response actions"; Helpful and Not helpful are toggles (`aria-pressed`), and a rating given or taken back is said.
- **What's still yours:** announcing a failure out loud if it matters right then (the log reads only additions), and moving focus after a send fails.

### Keyboard

| Key | Does |
| --- | --- |
| Tab | To the log, then through its buttons and links, then the composer |
| ↑ ↓, PageUp, PageDown, Home, End | Scroll the log while it has focus |
| Enter (in the composer) | Sends the message |
| Shift+Enter | A new line in the message |

## Props

### Chat

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children` | `ReactNode` | | ChatMessage and ChatDivider elements, oldest first, each with a key. |
| `hasOlder` | `boolean` | `false` | Shows "Load earlier messages" at the top. |
| `onLoadOlder` | `() => void` | | Called by that button. |
| `loadingOlder` | `boolean` | `false` | The button says it's loading. |

It leaves out `onSubmit` of the `<form>` it renders.

`id`, `className`, `ref` and other props go to the outer `<div>`; `aria-label` and `aria-labelledby` name the log.

### ChatMessage

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children` | `ReactNode` | | The text; line breaks are kept. |
| `author` | `ReactNode` | | Who wrote it. |
| `avatar` | `ReactNode` | | A picture beside it, such as `<Avatar size="sm" />`. |
| `time` | `Date \| number \| string` | | When it was sent: relative time today ("5 minutes ago"), the time of day after that ("9:41 AM"), since the day divider above says which day. The full date is on hover. |
| `own` | `boolean` | `false` | The reader's own message. |
| `hideAuthor` | `boolean` | `false` | For later messages in a row from the same person. |
| `status` | `'sending' \| 'failed'` | | An own message on its way, or one that didn't go. |
| `onRetry` | `() => void` | | Adds "Try again" to a failed message. |
| `attachments` | `ReactNode` | | Attachment elements under the text. |
| `streaming` | `boolean` | `false` | The text is still arriving. |
| `thinking` | `boolean` | `false` | "Thinking…" while an assistant has no words yet; the text replaces it. |
| `reasoning` | `ReactNode` | | The assistant's reasoning, in a section closed until it's opened. |
| `reasoningTime` | `number` | | How long it thought, in seconds: "Thought for 12 seconds". |
| `steps` | `ChatStep[]` | | Tools it called on the way, above the text (see ChatSteps). |
| `branch` | `number` | | Which version of a regenerated reply shows, from 1. |
| `branches` | `number` | | How many versions there are; 2 or more shows the switcher. |
| `onBranchChange` | `(branch: number) => void` | | Called with the version to show. |

### ChatDivider

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `date` | `Date \| number \| string` | | "Today", "Yesterday", or the date in the locale's words. |
| `children` | `ReactNode` | | Your own words in place of the date. |

### ChatSteps

The steps an assistant takes on its way to a reply, as an ordered list. `ChatMessage` draws it from `steps`; use it alone outside a message.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `steps` | `ChatStep[]` | | Each `{ id, label, status, detail? }`; `status` is `"running"`, `"done"` or `"failed"`. |

### ChatApproval

An assistant asks before it acts. The children say what it will do and name the card.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `children` | `ReactNode` | | What it will do, in words. Kept as the record. |
| `detail` | `ReactNode` | | More about it, such as the command or what changes. |
| `status` | `'pending' \| 'approved' \| 'denied'` | `'pending'` | Answered, it becomes a one-line record. |
| `onApprove` / `onDeny` | `() => void` | | Called by Approve and Deny. |

### ChatReplyActions

The row under an assistant's reply. Each button is there only when its prop is. Every other prop goes to the `div` (a group named "Response actions").

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `copyText` | `string \| () => string \| Promise<string>` | | The reply's text, for Copy. |
| `onRegenerate` | `() => void` | | Called by Regenerate. |
| `feedback` | `'good' \| 'bad' \| null` | | The rating given (controlled). |
| `onFeedback` | `(feedback) => void` | | Called with `'good'`, `'bad'`, or `null` when the pressed one is pressed again. |

### ChatCitation

A numbered source in a reply, as a link. Every other prop goes to the `a`.

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `href` | `string` | | Where the source is. |
| `index` | `number` | | Its number in the reply, from 1. |
| `children` | `ReactNode` | the host | The source's name, in place of its host. |

### ChatComposer

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` / `defaultValue` | `string` | | The text, controlled or not. |
| `onValueChange` | `(value: string) => void` | | Called as the text changes. |
| `onSend` | `(text: string) => void` | | Called with the text on Send or Enter. |
| `streaming` | `boolean` | `false` | Send becomes Stop. |
| `onStop` | `() => void` | | Called by Stop. |
| `placeholder` | `string` | | The field's placeholder. |
| `disabled` | `boolean` | `false` | Turns the field and buttons off. |
| `attachments` | `ReactNode` | | Files about to be sent, above the field. |
| `actions` | `ReactNode` | | More buttons before Send. |
| `maxRows` | `number` | `6` | How far the field grows before it scrolls. |

`aria-label` renames the field ("Message"); `className`, `ref` and other props go to the `<form>`.

## Component tokens

Each is an optional override: set it on the page, a container or one Chat. The list lives in `src/components/Chat/chat.tokens.json` (also in `design-tokens/components/`).

<!-- token-table:start (made from chat.tokens.json by npm run tokens: edit the descriptions there) -->
| Token | Default | Use |
| --- | --- | --- |
| `--chat-text` | `fg` | Message text and authors (4.5:1 on both bubbles). |
| `--chat-muted` | `fg-secondary` | Times, day dividers and "Sending…" (4.5:1 on the page). |
| `--chat-bubble-bg` | `fill-secondary` | Others' message bubbles: a step above the card or page they sit on, in light and dark. |
| `--chat-own-bubble-bg` | `accent-subtle` | The reader's own message bubbles. |
| `--chat-failed-border` | `danger` | The outline of a message that didn't go. |
| `--chat-error` | `fg-danger` | "Not sent" (4.5:1 on the page). |
| `--chat-divider` | `separator` | The day divider's lines. |
| `--chat-focus-ring` | `fg-accent` | The ring around the focused conversation. |
| `--chat-step-done` | `fg-success` | ChatSteps: a done step's check (3:1 on the surface). |
| `--chat-citation-bg` | `bg-raised` | ChatCitation: a source chip's background, so it stands out on a bubble. |
| `--chat-bubble-radius` | `radius-container` | A bubble's corners (12px). |
| `--chat-padding` | `spacing-4` | Space around the conversation and the composer (16px). |
| `--chat-gap` | `spacing-3` | Space between messages (12px). |
| `--chat-bubble-padding-x` | `spacing-3` | Space at a bubble's sides (12px). |
| `--chat-bubble-padding-y` | `spacing-2` | Space above and below a bubble's text (8px). |
| `--chat-reasoning-indent` | `spacing-3` | ChatMessage: how far the reasoning text sits in from its rule. |
<!-- token-table:end -->
