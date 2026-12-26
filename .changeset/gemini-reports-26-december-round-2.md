---
"@diki-stwn/serupa-ds": patch
---

Fixes from the second round of Gemini's reports of 26 December.

- **One press, one send.** Two quick presses before the screen has answered the first now act once: AIChat's suggestions, Stop, Regenerate and Try again, Chat's Load earlier messages, Alert's ×, AuthCard's Sign in and Verify, CartSummary's Remove, CommentThread's Post reply, Save and Delete, and FileUpload's Remove.
- **Nothing said for a screen that has gone.** An answer that comes after its component has left the page no longer speaks or calls back: CopyButton's Copied, AuthCard's onSignedIn, CartSummary's Check out, CommentThread's reply and save, EmptyNoAccess's request, and Checkout's order and promo code. A toast that confirms what was done still shows.
- **A popover on a part of the page that goes inert closes.** A ContextualHelp, Menu or picker open on a Carousel slide closes when the carousel moves on without a click.
- Carousel stays on the slide it moved back to when slides are taken away and put back. KeyboardShortcuts held shut with `open={false}` no longer opens once `open` is let go. ErrorBoundary keeps focus on its fallback when Try again breaks again.
- At 320px: a Fab over a BottomNav keeps room for both, so a focused link isn't left under it; a heatmap's long row name is cut short rather than squeezing the cells to a pixel; EmptyState's words stay inside the screen in Safari.
- Faq shows its search when it opens on one (`defaultQuery`), so that search can be cleared, and says nothing about matches when it has no questions. BottomNavLink draws no badge for `badge=""`. EmptyState offers a suggestion given twice once.
- Quicker searches: CommandPalette builds a large group in one pass, MentionInput folds each name once rather than once a keystroke and doesn't lay out its caret copy again while typing after the @, and `highlightRanges` reads a text it can't match in one pass.
