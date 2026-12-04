---
name: Mobile overflow diagnosis
description: How to investigate page-wide horizontal overflow during responsive layout work.
---

When a full-page horizontal overflow check fails, identify the elements extending beyond the viewport before changing styles. The edited component may not be the source, and several unrelated page elements may contribute.

**Why:** Responsive overflow checks can expose hidden issues outside the specific component being changed; broad fixes without locating the source risk unnecessary layout changes.

**How to apply:** Check `document.documentElement.scrollWidth` at the requested viewport widths, then inspect overflowing element bounds and intrinsic sizes before adjusting CSS.
