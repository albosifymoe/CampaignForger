# Changelog

## [1.1.2] - UI Theme Trimming - 2025-12-24

### Changed
- **Shadows**: Reduced glow intensity by ~50% across all shadow variables
- **Button**: Removed pulsing `cta-glow` animation, now uses static subtle shadow
- **Hover States**: Simplified to subtle lift + shadow increase (no neon glow)
- **Toggle Buttons**: Active state uses background/border only, no glow
- **Slider Thumb**: Changed from coral glow to neutral drop shadow
- **Focus States**: Reduced to simple 2px ring

### Removed
- `@keyframes glow` and `@keyframes cta-glow` animations
- `@keyframes color-pulse` animation
- Floating orbs (`.floating-orb`, `@keyframes orb-float`)
- `.pulse-glow` class functionality

## [1.1.1] - Image Config Fix - 2025-12-23

### Fixed
- **Aspect Ratio**: Now properly sent to Gemini API (was being ignored due to missing `responseModalities`).
- **API Config**: Added required `responseModalities: ['TEXT', 'IMAGE']` to enable `imageConfig` processing.

### Added
- **Resolution Control**: New 1K/2K/4K toggle in Creative Controls (next to Format).
- **Dynamic Footer**: Resolution display now reflects current selection.

## [1.1.0] - Midnight Glass Update - 2025-12-22

### Added
- **UI Theme**: "Midnight Glass" design system (Tailwind v4) with deep void backgrounds and neon accents.
- **Animations**: Framer Motion integration for entry animations, shimmers, and hover states.
- **Parallel Gen**: Refactored generation pipeline to run 4 styles concurrently.

### Changed
- **UploadArea**: Added 3D tilt effect and glassmorphism styling.
- **ImageGrid**: improved layout responsiveness and loading skeletons.
- **Architecture**: Moved to dedicated `services/geminiService.ts` and `types.ts`.

## [1.0.0] - Initial MPV - 2025-12-18

### Added
- Basic "Analyze -> Generate" pipeline with Gemini 1.5 Flash/Pro.
- Sequential image generation.
- Basic download functionality.
