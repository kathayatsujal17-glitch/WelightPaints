---
name: Mockup artifact setup
description: Handling an existing reserved sandbox directory when creating a mockup artifact.
---

If `createArtifact` reports that `artifacts/mockup-sandbox` already exists even though it contains no usable scaffold, leave it intact and create the mockup under a unique slug. Use the workflow name and preview path returned for that artifact.

**Why:** The default directory can exist without being registered as a usable artifact, and deleting it risks removing workspace-owned files.

**How to apply:** Inspect the existing directory, avoid deleting it, choose a project-specific slug, then install the sandbox dependencies and restart its returned preview workflow.
