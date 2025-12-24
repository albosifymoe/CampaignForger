# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
npm install       # Install dependencies
npm run dev       # Start Vite dev server on port 3000
npm run build     # Production build (outputs to dist/)
npm run preview   # Preview production build
```

## Environment Setup

Create `.env.local` with your Gemini API key:
```
GEMINI_API_KEY=your_key_here
```

The key is injected via Vite's `define` config as `process.env.API_KEY` and `process.env.GEMINI_API_KEY`.

## Project Overview

CampaignForger is a single-page React 19 + TypeScript application that transforms product photos into professional marketing campaign assets using Google Gemini AI. It uses the "Midnight Glass" UI theme with glassmorphism effects.

## Technology Stack

- **Framework**: React 19 with TypeScript
- **Build**: Vite 6 with @vitejs/plugin-react
- **Styling**: Tailwind CSS v4 with custom theme in `index.css` using `@theme` directive
- **Animation**: Framer Motion for UI animations
- **AI**: Google GenAI SDK (`@google/genai`) for Gemini API
- **File Downloads**: file-saver library with File System Access API fallback

## Architecture

### File Structure

```
├── App.tsx                    # Main orchestrator - state, preferences, generation pipeline
├── index.tsx                  # React entry point
├── types.ts                   # TypeScript interfaces and enums
├── components/
│   ├── UploadArea.tsx         # Drag-drop image upload with base64 conversion
│   ├── ImageGrid.tsx          # Generated images gallery with download handling
│   └── ImageLightbox.tsx      # Fullscreen image preview with navigation
├── services/
│   └── geminiService.ts       # Gemini API integration layer
├── index.css                  # Tailwind v4 theme + custom glass components
├── tailwind.config.cjs        # Tailwind configuration
└── vite.config.ts             # Vite config with custom middleware
```

### Data Flow Pipeline

1. **Image Upload** (`UploadArea.tsx`): User uploads image → FileReader converts to base64 → `onImageSelected(base64.split(',')[1])` passes pure base64 to App
2. **AI Analysis** (`geminiService.ts:analyzeProductImage`): Sends image to `gemini-3-flash-preview` → Returns structured JSON with product type, category, colors, and creative direction
3. **Parallel Image Generation** (`geminiService.ts:generateSocialImage`): Fires 4 concurrent requests to `gemini-3-pro-image-preview` → Each style (Lifestyle, POV, In-Action, Flat Lay) generates independently for ~4x speedup
4. **Progressive Display** (`ImageGrid.tsx`): Images appear as they complete (not batch) → Download via File System Access API with anchor fallback

### Key Types (`types.ts`)

```typescript
interface VisualPreferences {
  primaryColor: string;
  secondaryColor: string;
  theme: 'default' | 'modern_tech' | 'warm_lifestyle' | 'minimal_clean' | 'bold_vibrant' | 'luxury_premium';
  aspectRatio: '1:1' | '4:5' | '9:16' | '16:9';
  mood: number; // 0 (Calm) to 100 (Energetic)
  propsDensity: 'minimal' | 'moderate' | 'rich';
}

interface AnalysisResult {
  productType: string;
  category: 'food_beverage' | 'tech_electronics' | 'beauty_fashion' | 'home_lifestyle' | 'other';
  colors: string[];
  creativeDirection: { lightingMood, texturePalette, backgroundStyle, compositionRule };
}

enum GenerationStyle { LIFESTYLE, IN_ACTION, POV, FLAT_LAY }
```

### Gemini API Integration (`services/geminiService.ts`)

**Models Used**:
- `gemini-3-flash-preview` - Text/vision model for image analysis
- `gemini-3-pro-image-preview` - Image generation model

**Analysis Request**: Uses structured JSON output via `responseSchema` with `responseMimeType: "application/json"` to enforce schema compliance.

**Generation Request**: Combines analysis results, user preferences, and style-specific prompts. Uses `imageConfig: { aspectRatio, imageSize: "1K" }` for output configuration.

Fresh `GoogleGenAI` instance is created per API call to ensure current API key usage.

### AI Studio Integration

The app integrates with Google AI Studio's key management via `window.aistudio` interface:
- `hasSelectedApiKey()` - Check if API key is configured
- `openSelectKey()` - Open AI Studio key selector

### Custom Vite Middleware (`vite.config.ts`)

A `localSaveImagePlugin` provides `/api/local-save-image` endpoint for development-mode file downloads with proper filename handling.

## Styling System

### Midnight Glass Theme

The theme is defined in `index.css` using Tailwind v4's `@theme` directive:

**Core Colors**:
- `void` (#050510) - Deepest background
- `obsidian` (#0a0a1a) - Card backgrounds
- `neon-violet/blue/cyan/pink/green` - Accent colors
- `glass-light/border/white` - Glassmorphism RGBA values

**Key CSS Classes**:
- `.glass-card` - Glassmorphism container with backdrop blur
- `.neon-button` - Gradient button with glow effect
- `.shimmer-skeleton` - Loading state with shimmer animation
- `.gradient-text` - Multi-color gradient text
- `.upload-portal` - Dashed border upload zone
- `.toggle-group` / `.toggle-btn` - Segmented control styling
- `.glass-input` / `.glass-select` - Form element styling

### Custom Animations

Defined in both `index.css` (keyframes) and `tailwind.config.cjs`:
- `float` - Gentle vertical bobbing
- `shimmer` - Loading skeleton effect
- `glow` - Pulsing box-shadow
- `gradient` - Background position cycling

## Component Responsibilities

### App.tsx (Main Orchestrator)
- Manages all application state (`base64Image`, `generatedImages`, `isAnalyzing`, `isGenerating`, `prefs`)
- Validates API key via `window.aistudio` interface
- Coordinates analyze → generate pipeline with parallel execution
- Renders header, sidebar, upload area, controls, and image grid

### UploadArea.tsx
- Handles drag-drop and file picker for image upload
- Converts image to base64 using FileReader
- Provides 3D tilt effect on hover when image is loaded
- Shows "Remove BG" and "Enhance" buttons (currently disabled/placeholder)

### ImageGrid.tsx
- Displays 2x2 (mobile) or 4-column grid of generated images
- Three states: empty (placeholder slots), loading (shimmer skeletons), populated (images)
- Progressive rendering as images complete generation
- Download handling with File System Access API → anchor tag fallback
- Animated entrance with Framer Motion (spring physics)
- Integrates with ImageLightbox for fullscreen preview (click any image)

### ImageLightbox.tsx
- Fullscreen modal overlay for viewing generated images at full size
- Keyboard navigation (Escape to close, Arrow keys to navigate)
- Click outside or X button to close
- Download button within the lightbox
- Displays style name (e.g., "Lifestyle Context") as caption
- Smooth enter/exit animations with Framer Motion's AnimatePresence

## Path Aliases

`@/` maps to project root (configured in both `vite.config.ts` and `tsconfig.json`).

Example: `import { GeneratedImage } from '@/types'`
