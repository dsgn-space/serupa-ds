---
"@diki-stwn/serupa-ds": patch
---

An empty title or label (`''` or `false`) now counts as none, as it already did in Popover, Chart, Sidebar and TableOfContents:

- **ErrorSummary**'s heading says how many problems there are, rather than being an empty heading.
- **KeyboardShortcuts** and **NotificationCenter** keep their own titles ("Keyboard shortcuts", "Notifications"), so their dialog has a name.
- **ContextualHelp**'s panel is named after its button, rather than having no name.
- **Menu**'s `MenuGroup` isn't named by an empty label.
- **Timeline**'s `TimelineItem` draws no empty title line.
