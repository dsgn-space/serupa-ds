---
'@diki-stwn/serupa-ds': patch
---

ImageCropper's "The picture couldn't be loaded", Appointment's free times for a picked day, and DataExport's "We're preparing your data" now go through the shared announcer. Before, each was a status region drawn already holding its words, which some screen readers (VoiceOver among them) don't read. The words still show where they did; the frame's message is no longer a status of its own, so it is said once.
