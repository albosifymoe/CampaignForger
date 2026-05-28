# CampaignForger Project Memory (agent.md)

CampaignForger is a single-page React 19 + TypeScript application that transforms product photos into professional marketing campaign assets using Google Gemini AI. It features the refined "Midnight Glass" UI theme with glassmorphism effects, parallelized image generation, and native file downloads.

## 🎯 Project Goals & Success Criteria
- **Instant High-End Campaigns**: Allow users to drag-and-drop a product photo and generate a set of 4 tailored campaign assets representing different marketing angles:
  1. **Lifestyle Context**
  2. **POV Hand-Held**
  3. **In-Action Usage**
  4. **Creative Flat Lay**
- **Speed & Efficiency**: Utilize concurrent API requests to generate all 4 assets in parallel, targeting an execution time of ~12-15 seconds rather than standard sequential loads (~1 minute).
- **Premium Aesthetics**: Keep the UI clean, modern, and beautiful using the "Midnight Glass" design system, while avoiding overwhelming glow effects or distracting animation loops.
- **Client-Side Autonomy**: Run the AI generations directly through the Google GenAI SDK using Vite environment configuration or AI Studio integration (`window.aistudio`).

## 🛠 Tech Stack & Version Constraints
- **Framework**: React 19 (`react@19.2.3`, `react-dom@19.2.3`)
- **Language**: TypeScript (`typescript@~5.8.2`)
- **Build Tool**: Vite 6 (`vite@6.2.0`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite` & `@tailwindcss/postcss` at `^4.1.18`)
- **Animation**: Framer Motion (`framer-motion@12.23.26`)
- **AI Integration**: Google GenAI SDK (`@google/genai@^1.34.0`)
- **File Utilities**: File System Access API with `file-saver@^2.0.5` fallback
- **CSS Preprocessors**: Autoprefixer (`^10.4.23`), PostCSS (`^8.5.6`)

## 🎨 Design System & UX Guidelines ("Midnight Glass")
- **Palette**:
  - `void` (`#050510`): Main deep background
  - `obsidian` (`#0a0a1a`): High-end card containers
  - `neon-violet` / `neon-blue` / `neon-cyan` / `neon-pink` / `neon-green`: Distinctive high-contrast accents
  - `glass-light` / `glass-border` / `glass-white`: RGBA definitions for glassmorphism
- **Typography**: Clash Display (display headings) + Satoshi (body copy) for an ultra-premium, bespoke tech feeling (never generic Inter or Arial).
- **Glow & Shadow Rules**: Following the UI Theme Trimming update (V1.1.2), keep box shadows and glow effects subtle. Avoid keyframed pulsing shadows or floating visual background orbs. Focus on micro-interactions (e.g., button lift of `translateY(-2px)` on hover).
- **Skeletons & Transitions**: Use Framer Motion for progressive, spring-based animations when images settle into the gallery, and shimmer skeleton elements during analysis.

## 📂 Architecture Overview & Folder Structure
CampaignForger utilizes a decoupled, single-page application structure.

```
├── App.tsx                    # Controller & Orchestrator - preferences, pipeline state, main view
├── index.tsx                  # React DOM entry point
├── types.ts                   # Unified TypeScript definitions (interfaces/enums)
├── components/
│   ├── UploadArea.tsx         # Drag-and-drop ingestion with base64 conversion & hover tilt effect
│   ├── ImageGrid.tsx          # 2x2 grid containing shimmer skeletons and completed assets
│   └── ImageLightbox.tsx      # Fullscreen light-box with navigation & direct downloads
├── services/
│   └── geminiService.ts       # Stateless Gemini API wrappers for Flash (analysis) & Pro (image gen)
├── utils/
│   └── downloadUtils.ts       # High-fidelity downloader supporting showSaveFilePicker & anchor fallbacks
├── index.css                  # Tailored Tailwind CSS variables, base styles, and glass classes
├── tailwind.config.cjs        # Tailwind fallback settings & custom configurations
├── tsconfig.json              # TypeScript compilation setup
└── vite.config.ts             # Vite setup with local saving endpoint middleware for dev environments
```

## 🔌 Core Data Pipeline & AI Models
1. **Ingestion**: `UploadArea.tsx` converts image file to base64 and propagates it up to `App.tsx`.
2. **Analysis**: `geminiService.ts:analyzeProductImage` calls **`gemini-3-flash-preview`** with the base64 payload. Returns a structured JSON containing product categorizations, natural color themes, visual cues, and a detailed `creativeDirection` layout.
3. **Distribution**: `App.tsx` fires 4 parallel async calls to `geminiService.ts:generateSocialImage` to minimize latency.
4. **Generation**: `gemini-3-pro-image-preview` generates each styled asset based on custom style directives, visual preferences, and base64 seed.
5. **Rendering & Saving**: Completed images progressively update in the `ImageGrid.tsx` gallery. Saved via the File System Access API.

## 🚧 Constraints & Forbidden Actions
- **No Heavy Glows**: Never re-introduce loud pulsing neon glows or multiple heavy shadows. Stick to static, polished card layouts.
- **Pure Base64 Passing**: Always isolate pure base64 strings from data URL headers (`data:image/jpeg;base64,`) before sending to the Gemini API.
- **Do Not Block Generations**: Keep image generations parallel and progressive; do not block all rendering until all 4 resolve.
- **No Hardcoded API Keys**: Ensure keys are injected dynamically or requested using the `window.aistudio` interface.

## 🔄 Git/Branch Workflow Rules
- **Stable Branch**: `main` houses production-tested versions.
- **Feature Branch**: Perform experiments, visual tune-ups, or bug fixes on designated feature branches (e.g., currently developing on `ui-theme-trimming`).
- **Commits**: Keep commits concise and meaningful with explicit scope prefixing (e.g., `style: ...`, `fix: ...`, `docs: ...`).

## 💻 Common Development Commands
```bash
npm install       # Install workspace dependencies
npm run dev       # Start the Vite development server (port 3000)
npm run build     # Compile production code bundle into dist/
npm run preview   # Run a local preview of the production bundle
```

## 🐛 Known Issues & Technical Debt
- **Local Dev saving**: The custom vite local-save middleware relies on the `/api/local-save-image` endpoint. In production hosting environments, this falls back gracefully to standard browser downloads.
- **API Preview Models**: Relies on `-preview` models (`gemini-3-flash-preview` and `gemini-3-pro-image-preview`). Monitor Google's release schedule for the eventual stable production models to migrate endpoints.

## 📝 Document Update Log
- **2026-05-28**: Created root-level `agent.md` mapping project specification, Midnight Glass constraints, structural directories, and current development state. Last updated by Antigravity (CTO).
