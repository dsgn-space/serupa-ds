---
"@diki-stwn/serupa-ds": patch
---

A read-only control now changes nothing, and says nothing changed:

- **Checkbox**, **Switch** and **Radio**: clicking or pressing Space on a read-only box no longer fires a surrounding form's `onChange`. React made a change event from the click even though the box put itself back.
- **DateRangePicker**: pressing Enter in, or leaving, a read-only range whose start is past its end no longer clears the end.
- **NumberInput**: pressing Enter on a value nobody typed now leaves it alone, as leaving the field already does. Before, Enter clamped a value outside `min` and `max` and reported a range error, and in a read-only field it rounded the value to its step.
