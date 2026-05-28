# Architecture

## Overview
CampaignForger is a fully client-side single-page application built on React 19, Vite, and Tailwind CSS v4. It uses direct integrations with the Google GenAI SDK to perform product analysis and multi-style image generation in parallel.

## System Flow Diagram
```mermaid
graph TD
    A[User Upload] -->|Base64| B[App Orchestrator]
    B -->|Image| C[Gemini Flash Analysis]
    C -->|JSON: Creative Direction| B
    B -->|Parallel Requests| D{Generation Engine}
    D -->|Request 1| E[Lifestyle]
    D -->|Request 2| F[POV]
    D -->|Request 3| G[In-Action]
    D -->|Request 4| H[Flat Lay]
    E & F & G & H -->|Progressive| I[Image Grid UI]
```

## Folder Structure & Code Layout
```
src/
├── components/
│   ├── UploadArea.tsx     # Ingests images via drag-drop, handles FileReader base64, presents micro-interactions
│   ├── ImageGrid.tsx      # Multi-column grid showcasing skeletons and populated generated assets progressively
│   └── ImageLightbox.tsx  # Fullscreen overlays for zoomed previews, keyboard navigation, and direct downloads
├── services/
│   └── geminiService.ts   # Integrates Google GenAI SDK (multimodal analysis & parallel image generation)
├── utils/
│   └── downloadUtils.ts   # Reliable downloads via File System Access API with anchor tag fallbacks
├── types.ts               # Core VisualPreferences, AnalysisResult, and GenerationStyle enums
└── App.tsx                # Central state orchestrator and UI shell
```

## Tech Stack
| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend** | React 19 + TypeScript | `^19.2.3` / `~5.8.2` | Application structure, state, and rendering |
| **Styling** | Tailwind CSS v4 | `^4.1.18` | Refined "Midnight Glass" layout and premium design tokens |
| **Animation** | Framer Motion | `^12.23.26` | Spring entrance effects, transitions, and hover states |
| **AI Layer** | Google GenAI SDK | `^1.34.0` | `gemini-3-flash-preview` and `gemini-3-pro-image-preview` access |
| **File I/O** | File System Access | Native / fallback | Native OS Save-As dialogs |

## Data Flow Pipeline
1. **Upload & Conversion**: `UploadArea` handles image file drop, converts to Base64 using a `FileReader`, and fires the `onImageSelected` handler to lift base64 state to `App.tsx`.
2. **Multimodal Analysis**: `App.tsx` feeds the pure base64 (without headers) to `geminiService.ts:analyzeProductImage` which contacts `gemini-3-flash-preview`. The model is configured to return a strict JSON structure outlining categorization, natural palettes, packaging style, and ad-friendly `creativeDirection` guidelines (lighting, texture, background, composition).
3. **Concurrent Generation**: The returned JSON structure is merged with user control preferences (theme, aspect ratio, mood, prop density) in `App.tsx`. The orchestrator starts 4 concurrent generation tasks (lifestyle, POV, action, flat-lay) using `geminiService.ts:generateSocialImage` contacting `gemini-3-pro-image-preview`.
4. **Race-to-Finish Rendering**: Each image resolves independently and progressive gallery slots settle via Framer Motion, avoiding batch-load waiting.
5. **Download Pipeline**: Click downloads invoke `utils/downloadUtils.ts` which uses the standard native browser `showSaveFilePicker` if available, letting users select custom disk directories, and falls back gracefully to synthetic anchor downloads.

## Design Decisions
| Decision | Rationale |
| :--- | :--- |
| **Fully Client-Side Integration** | Bypasses backend delays and infrastructure costs. Excellent for prototypes and fast iteration. |
| **Direct AI Studio Key Picker** | Uses `window.aistudio` API keys directly, conforming with Google developer integrations, while offering local env fallback. |
| **Theme Trimming (V1.1.2)** | Toned down glows and animations to focus on a premium, clean layout. Retained aesthetic elegance without visual noise. |
