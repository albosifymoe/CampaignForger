---
description: Update project documentation (spec, status, changelog) before committing.
---

1. View the current git status and recent changes
   `git status`
   `git log -n 5 --oneline`

2. Read the current project status and changelog to see what needs updating
   // turbo
   `cat plans/project_status.md`
   // turbo
   `cat plans/changelog.md`

3. Prompt the user: "I see you're about to commit. Would you like me to update `plans/project_status.md` or `plans/changelog.md` to reflect recent changes first?"
