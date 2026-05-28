# Changelog

All notable changes to the CampaignForger project will be documented in this file.

## [2.0.0] - Pure OpenAI Migration & 42% Bundle Optimization - 2026-05-28

### Added
- **Pure OpenAI Pipeline**: Transitioned the entire app to OpenAI. Decommissioned Google's Gemini SDK (`@google/genai`) completely.
- **Structured Vision Analysis**: Integrated `gpt-4o-mini` with strict JSON schema Structured Outputs to perform type-safe, high-speed product aesthetic analysis.
- **Multimodal Autoregressive Generations**: Connected the parallel generation pipeline to OpenAI's native `gpt-image-1` / `gpt-image-2` image-editing endpoint (`/v1/images/edits`) to edit raw product photos while fully preserving product labels and branding.
- **Premium Key Input UI**: Built a glassmorphic API Key input overlay in `App.tsx` requesting an OpenAI API Key if missing from `.env.local`, with secure `localStorage` persistence.

### Changed
- **Bundle Optimization**: Stripped out the entire Google SDK, shrinking the compiled production bundle size by **42%** (from **599 kB** to **346 kB**) and speeding up Vite compilation to **2.01s**.
- **Service Refactor**: Created `services/openaiService.ts` to manage all client-side uploads using optimized fetch `multipart/form-data` requests.

### Removed
- **Gemini Service**: Deleted `services/geminiService.ts` and decommissioned all "Nano Banana Pro" API dependencies.

## [1.1.2] - UI Theme Trimming - 2025-12-24

### Changed
- **Shadows**: Reduced glow intensity by ~50% across all shadow variables in `index.css`.
- **Buttons**: Removed pulsing `cta-glow` animation from neon buttons, transitioning to static subtle shadows.
- **Hover States**: Simplified interactive hovers to subtle lifts + shadow size increases.
- **Toggle Controls**: Active selection states refined to utilize background color and border highlights instead of aggressive glows.
- **Slider Control**: Replaced coral glow on slider thumb with elegant drop shadows.
- **Focus Rings**: Reduced input focus glow to simple 2px borders.

### Removed
- Keyframe animations `@keyframes glow` and `@keyframes cta-glow`.
- Rotating pulsing gradient background animation `@keyframes color-pulse`.
- Asymmetric background floating orbs (`.floating-orb`, `@keyframes orb-float`).
- Animated `.pulse-glow` class styles.

## [1.1.1] - Image Config Fix & Resolution Control - 2025-12-23

### Added
- **Resolution Control**: Built a 1K/2K/4K toggling group in creative controls to adjust generated image quality.
- **Dynamic Feedback**: App footer updated to dynamically reflect current aspect ratio and resolution status.

### Fixed
- **Aspect Ratio Config**: Patched a bug where Gemini API ignored requested aspect ratios. Added the mandatory `responseModalities: ['TEXT', 'IMAGE']` config parameter to Vite-side requests to force processing of the `imageConfig` schema.

## [1.1.0] - Midnight Glass Theme & Parallel Generation - 2025-12-22

### Added
- **UI Design System**: Implemented the complete "Midnight Glass" dark mode theme featuring rich void backdrops, blurred glass card overlays, and high-fidelity accents.
- **Animations**: Integrated Framer Motion transitions, spring entry systems, and skeleton loader shimmers.
- **Concurrency**: Refactored the generation pipeline to launch all 4 creative style calls concurrently, yielding a ~4x speed improvement.

### Changed
- **UploadArea**: Redesigned drop zone with glassmorphism overlays and hover 3D tilt effects.
- **ImageGrid**: Polished structural layouts for responsive grid distribution.
- **Service Layer**: Decoupled Gemini calls into dedicated helper services `services/geminiService.ts`.

## [1.0.0] - Initial MVP - 2025-12-18

### Added
- Functional "Analyze -> Generate" pipeline leveraging Google Gemini 1.5.
- Sequential rendering of marketing visual packs.
- Generic browser file downloads.
