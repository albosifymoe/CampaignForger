# CampaignForger Project Spec

**One-line Pitch:** A single-page AI tool that transforms product photos into professional marketing campaign assets using Google Gemini 1.5.

## 🎯 Core Objectives
1.  **Instant Content:** User uploads 1 product photo → receives 4 varied marketing assets (Lifestyle, POV, In-Action, Flat Lay).
2.  **Visual Excellence:** "Midnight Glass" UI theme with premium animations and drag-and-drop simplicity.
3.  **Client-Side AI:** Direct integration with Google GenAI SDK (no backend proxy) for speed and simplicity.

## 🛠 Tech Stack

| Layer         | Technology            | Key Library/Version                    |
| :------------ | :-------------------- | :------------------------------------- |
| **Framework** | React 19 + TypeScript | `react@19.0.0`, `vite@6.0.0`           |
| **Styling**   | Tailwind CSS v4       | `@theme` directive, custom `index.css` |
| **Animation** | Framer Motion         | `framer-motion@11`                     |
| **AI SDK**    | Google GenAI SDK      | `@google/genai`                        |
| **State**     | React Context/State   | Local state in `App.tsx` (simple arch) |
| **Build**     | Vite                  | `vite-plugin-react`                    |

## 🔌 API Specification (Google Gemini)

**Models**
- Analysis: `gemini-3-flash-preview` (Fast, multimodal)
- Generation: `gemini-3-pro-image-preview` (High quality image gen)

**Authentication**
- Key injection via `process.env.GEMINI_API_KEY` (Vite `define`).
- Supports AI Studio key selector `window.aistudio`.

## 📦 Key Deliverables
- **4 Generated Images**: 1024x1024 (1:1) or other aspect ratios.
- **Progressive UI**: Images load as they finish (parallel execution).
- **Download**: Native "Save As" via File System Access API.

## 🎨 Design System: "Midnight Glass"
- **Background**: Deep void (#050510) with animated gradient orbs.
- **Glassmorphism**: `backdrop-filter: blur(20px)` on cards.
- **Accents**: Neon gradients (Violet/Cyan) for active states.
- **Typography**: Inter (Clean, modern sans).
