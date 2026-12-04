---
name: Browser geometry checks
description: Avoid false alignment failures while smooth scrolling is active.
---

Measure related elements in one browser evaluation when checking their relative positions.

**Why:** Smooth scrolling can move the page between separate bounding-box calls, producing false alignment failures even when controls share a row.

**How to apply:** Read all relevant rectangles in a single synchronous browser evaluation before comparing their coordinates.
