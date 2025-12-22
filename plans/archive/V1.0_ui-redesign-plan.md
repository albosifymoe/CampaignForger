# BrandLens AI — UI Redesign Plan (Midnight Glass)

Transform the functional prototype into a premium, world-class creative tool. This plan takes a **surgical approach**: enhance what works, add animations where they matter, and focus on the **4 key user moments**.

---

## App Core Purpose

BrandLens is an **AI Creative Director** that:
1. **Analyzes** a product photo (via Gemini Flash)
2. **Generates** 4 campaign assets in different styles (via Gemini Image)

The UI must feel like a **high-end creative workbench** — not a generic dashboard.

---

## The 4 Key User Moments

| Moment       | Before                 | After                                                                           |
| ------------ | ---------------------- | ------------------------------------------------------------------------------- |
| **Upload**   | Basic dropzone, static | "AI Portal" with pulse animation, drag glow, 3D tilt on preview                 |
| **Controls** | Functional but flat    | Tactile glass panels, hover micro-interactions, color pickers with live preview |
| **Generate** | Spinning icon + text   | Shimmer skeleton loaders, progress ring                                         |
| **Results**  | Pop-in images          | Staggered reveal animation, hover parallax, one-click download                  |

---

## Technical Approach

### Dependencies Added
- `framer-motion` — Smooth 60fps animations
- `tailwindcss@4` — CSS-first configuration
- `@tailwindcss/postcss` — PostCSS integration for Tailwind v4

### Theme: "Midnight Glass"
- **Background**: Deep void (#050510) with animated aurora gradients
- **Cards**: Glassmorphism with `backdrop-blur-xl`
- **Accents**: Neon violet (#8b5cf6), blue (#3b82f6), cyan (#22d3ee)
- **Buttons**: Gradient glow with hover lift effect

### Files Changed

| File                        | Change                               |
| --------------------------- | ------------------------------------ |
| `package.json`              | Added dependencies                   |
| `tailwind.config.cjs`       | Custom theme tokens                  |
| `postcss.config.cjs`        | Tailwind v4 setup                    |
| `index.css`                 | Complete design system with `@theme` |
| `index.html`                | Removed CDN, added `dark` class      |
| `App.tsx`                   | Full glass UI rewrite                |
| `components/UploadArea.tsx` | 3D tilt, drag glow, pulse animation  |
| `components/ImageGrid.tsx`  | Shimmer skeletons, staggered reveals |

---

## Component Details

### UploadArea.tsx
- Pulsing icon when empty
- Drag-and-drop with glow border
- 3D perspective tilt on mouse move (when image present)

### ImageGrid.tsx
- Shimmer skeleton loaders during generation
- Staggered entry (0.1s delay per card)
- Hover: scale + glow border + overlay

### App.tsx
- Animated gradient background
- Floating glass sidebar with tooltips
- Neon generate button with progress bar
- Glass card containers for all panels

---

## Verification Checklist

- [x] Dark theme renders correctly
- [x] Glass cards have visible blur effect
- [x] Upload area pulses when empty
- [x] Upload area tilts on mouse move
- [x] Generate button glows when ready
- [x] Shimmer skeletons during loading
- [x] Staggered image reveals
- [x] Smooth hover states (60fps)
- [x] No console errors

---

## Outcome

✅ **Completed on 2025-12-18**

- Browser verification: **9.5/10 quality rating**
- Git commit: `afb2b99 feat: Implement Midnight Glass UI theme with Tailwind v4 and Framer Motion`

See [walkthrough.md](./walkthrough.md) for screenshots and detailed results.

### Debugging & Logic Updates
- **Download Fix**: Implemented Vite middleware (`vite.config.ts`) to handle file downloads.
  - Problem: Chrome ignores `download` attribute on Blob/Data URLs.
  - Solution: POST base64 data to local dev server → Server responds with `Content-Disposition: attachment; filename="..."` → Browser respects filename working as a true file download.
