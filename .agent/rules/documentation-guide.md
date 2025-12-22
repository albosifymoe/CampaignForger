---
trigger: always_on
---

# Project Documentation Guide

This file contains the complete documentation system, templates, and detailed guidelines for project setup. Copy relevant sections into each project as needed.

---

## Project Structure

```
project-root/
├── PROJECT.md                  # Project-level agent instructions (model-agnostic)
├── docs/
│   ├── ARCHITECTURE.md         # System design, folder structure, data flow
│   ├── CHANGELOG.md            # Chronological list of changes
│   ├── PROJECT_STATUS.md       # Current state, where we left off
│   └── reference/              # Complex feature documentation (as needed)
│       └── <feature-name>.md
├── plans/
│   └── <plan-files>.md         # Implementation plans
└── src/
    └── ...
```

---

## PROJECT.md (Project-Level Agent Instructions)

Every project should have a `PROJECT.md` in the root directory. This file is **model-agnostic** — it provides context for any AI agent (Claude, Gemini, GPT, etc.).

### What to Include

1. **Project Overview**
   - What the app does (one-liner)
   - Tech stack summary

2. **Development Commands**
   ```bash
   npm install       # Install dependencies
   npm run dev       # Start dev server
   npm run build     # Production build
   ```

3. **Environment Setup**
   - Required env variables (keys only, never values)
   - Example: "Create `.env.local` with `API_KEY=your_key_here`"

4. **Folder Structure**
   - Key directories and their purpose
   - Important files and responsibilities

5. **Architecture Summary**
   - How data flows through the app
   - Key integrations (APIs, databases)

6. **Styling/Design System** (if applicable)
   - Theme, components, patterns

7. **Constraints & Project Rules**
   - Tech preferences
   - Forbidden patterns
   - Known gotchas

### When to Update
- After architectural changes
- When adding integrations or dependencies
- When folder structure changes

### Model-Specific Compatibility

Some agents auto-read specific files:
- Claude Code → `CLAUDE.md`
- Antigravity → `GEMINI.md`

**Options:**
1. Symlink: `ln -s PROJECT.md CLAUDE.md`
2. Redirect file: "See PROJECT.md for all context"
3. Maintain both if project is small

---

## ARCHITECTURE.md (System Design)

Deep technical documentation. **Update only when structure/integrations change.**

### What to Include

1. **System Overview**
   - High-level description or diagram
   - Core responsibilities

2. **Component Breakdown**
   - Each major component/module
   - Dependencies between them

3. **Data Flow**
   - How data moves through the system
   - Request/response patterns
   - State management

4. **Database Schema** (if applicable)
   - Tables/collections
   - Relationships
   - Key fields

5. **External Integrations**
   - APIs consumed
   - Auth flows
   - Third-party services

6. **Key Design Decisions**
   - Why certain approaches were chosen
   - Trade-offs made

---

## CHANGELOG.md (Change History)

Chronological record of changes. **Update after every feature/fix.**

### Format

```markdown
# Changelog

## [YYYY-MM-DD]

### Added
- New feature X

### Changed
- Modified Y

### Fixed
- Bug Z

### Removed
- Deprecated feature W
```

### Rules
- Update immediately after completing any change
- One line per change
- Newest entries first
- Use categories: Added, Changed, Fixed, Removed

---

## PROJECT_STATUS.md (Session Continuity)

Tracks current state. **Update at end of every session.**

### Format

```markdown
# Project Status

## Last Updated
YYYY-MM-DD

## Current State
Brief description (e.g., "MVP complete, testing phase")

## Recently Completed
- [x] Feature A
- [x] Bug fix B

## In Progress
- [ ] Feature C (60% done)

## Blockers / Open Questions
- Waiting on X
- Need decision on Y

## Next Steps
1. Finish C
2. Implement D
3. Test E

## Session Notes
(Optional context for resuming)
```

---

## Reference Docs (Complex Features)

For features too detailed for ARCHITECTURE.md. **Create only when complexity warrants it.**

### Location
`docs/reference/<feature-name>.md`

### When to Create
- Payment/billing logic
- Complex API integrations
- Auth flows
- Business logic with edge cases
- Algorithms

### What to Include
- High-level overview
- Step-by-step flow
- Edge cases and handling
- Related files/components
- Testing notes

---

## Documentation Update Summary

| Document            | When to Update                              |
| ------------------- | ------------------------------------------- |
| `CHANGELOG.md`      | After every feature, fix, or change         |
| `PROJECT_STATUS.md` | End of every work session                   |
| `ARCHITECTURE.md`   | Only when structure or integrations change  |
| `PROJECT.md`        | When stack, commands, or constraints change |
| Reference docs      | Only when complexity requires it            |

---

## Templates

### PROJECT.md Template

```markdown
# [Project Name]

One-line description.

## Tech Stack

- **Framework:** 
- **Language:** 
- **Styling:** 
- **Database:** 
- **Key Libraries:** 

## Development Commands

\`\`\`bash
npm install       # Install dependencies
npm run dev       # Start dev server
npm run build     # Production build
\`\`\`

## Environment Setup

Create `.env.local` with:
\`\`\`
API_KEY=your_key_here
\`\`\`

## Folder Structure

\`\`\`
├── src/
│   ├── components/    # UI components
│   ├── services/      # API/business logic
│   └── ...
├── docs/              # Documentation
├── plans/             # Implementation plans
└── ...
\`\`\`

## Architecture Overview

[How the app works, data flow, key patterns]

## Constraints

- [Project-specific rules]
- [Tech preferences]
- [Known gotchas]
```

### CHANGELOG.md Template

```markdown
# Changelog

All notable changes to this project.

## [YYYY-MM-DD]

### Added
- Initial project setup

### Changed
- N/A

### Fixed
- N/A
```

### PROJECT_STATUS.md Template

```markdown
# Project Status

## Last Updated
YYYY-MM-DD

## Current State
[Brief description]

## Recently Completed
- [x] Item 1

## In Progress
- [ ] Item 2

## Blockers / Open Questions
- None

## Next Steps
1. Next task
```

### ARCHITECTURE.md Template

```markdown
# Architecture

## Overview

[High-level system description]

## Tech Stack

| Layer    | Technology |
| -------- | ---------- |
| Frontend |            |
| Backend  |            |
| Database |            |
| Auth     |            |

## Folder Structure

\`\`\`
src/
├── components/     # [Purpose]
├── services/       # [Purpose]
├── utils/          # [Purpose]
└── ...
\`\`\`

## Data Flow

[How data moves through the system]

## Key Components

### [Component 1]
- Purpose:
- Location:
- Dependencies:

### [Component 2]
- Purpose:
- Location:
- Dependencies:

## External Integrations

### [Integration 1]
- Purpose:
- Auth method:
- Key endpoints:

## Design Decisions

| Decision | Rationale |
| -------- | --------- |
| [Choice] | [Why]     |
```

---

## Quick Reference Checklist

### After Any Change
- [ ] CHANGELOG.md updated

### End of Session
- [ ] PROJECT_STATUS.md updated
- [ ] Next steps documented
- [ ] Blockers noted

### After Structural Changes
- [ ] ARCHITECTURE.md updated
- [ ] PROJECT.md still accurate

### When Resuming
- [ ] Read PROJECT_STATUS.md first
- [ ] Check ARCHITECTURE.md before structural work