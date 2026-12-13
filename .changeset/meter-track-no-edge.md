---
"@diki-stwn/serupa-ds": major
---

- **Breaking.** Meter's track has no edge, and `--meter-track-border` is removed. The edge was the track's own translucent `fill` drawn again over it, so it showed as a darker ring. The track is now the plain `fill` layer, the same as Progress's and Slider's.
- **Migration:** remove any `--meter-track-border` you set. To outline a meter, give `.srp-meter__track` your own `box-shadow`.
