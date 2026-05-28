# V2 - OpenAI GPT Image Migration Plan

This plan documents the transition of CampaignForger's image generation engine from **Gemini 3 Pro Image** (referred to in Google's Vertex/Gemini platform as **"Nano Banana Pro"**) to OpenAI's native multimodal autoregressive image model (**"gpt-image-1"** or **"gpt-image-2"**) using the OpenAI Images API.

---

## 🧠 Architectural Alignment & Model Capability

Moe, as your CTO, I want to clarify our alignment and highlight why this migration to OpenAI's **GPT Image** family is a perfect fit:

1. **Multimodal Autoregressive Editing**: Unlike standard text-to-image models (like DALL-E 3) which cannot take an input seed image, OpenAI's **`gpt-image-1` / `gpt-image-2`** models are natively multimodal autoregressive models. They take the raw uploaded product photo (the source image) and edit/blend it directly using our prompt. This **completely preserves your product's packaging details and branding**, exactly as "Nano Banana Pro" did!
2. **Zero User Text Input**: The user never types anything. The entire generation is driven by the backend analysis (via `gemini-3-flash-preview` extracting visual DNA and category) combined with user-driven UI toggles (accent colors, aspect ratios, quality, and theme).
3. **No External Library Overhead**: To avoid heavy, server-focused package bundling, we will interact with the OpenAI API using a highly optimized, native client-side `fetch` request using `multipart/form-data` uploads.

---

## 🔒 Safe Git Checkpoint

Before making any modifications, we have secured a clean, untracked-free commit state and checked out a dedicated, isolated feature branch:
- **Branch**: `feature/migrate-openai-gpt-image`
- **Status**: 🟢 **Clean and safe**. Any modifications are completely isolated from your master code.

---

## 🔎 Exact Code Lines & Parts to Change

Here is the exact mapping of what will change in the codebase:

### 1. `.env.local` & `.env.example`
We need to add the OpenAI credentials:
- **Files**: `.env.local` and `.env.example`
- **Addition**:
  ```env
  OPENAI_API_KEY=your_openai_api_key_here
  ```

### 2. `vite.config.ts` (Lines 79-82)
We need to inject `process.env.OPENAI_API_KEY` into the client-side bundle:
- **Current**:
  ```typescript
  define: {
    'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
  },
  ```
- **Proposed**:
  ```typescript
  define: {
    'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    'process.env.OPENAI_API_KEY': JSON.stringify(env.OPENAI_API_KEY)
  },
  ```

### 3. `services/geminiService.ts` (Lines 5-6, 68-167)
We will decommission the Google image generation model and delegate it to the new OpenAI service layer.
- **Decommission**: Remove `MODEL_IMAGE = 'gemini-3-pro-image-preview'` and delete the `generateSocialImage()` function.
- **Retain**: Keep `analyzeProductImage()` using `gemini-3-flash-preview` as our lightning-fast, zero-cost multimodal analyzer!

### 4. `App.tsx` (Lines 5-6, 99-100)
We will swap our generation imports and call the new OpenAI GPT Image service layer:
- **Current Imports**:
  ```typescript
  import { analyzeProductImage, generateSocialImage } from './services/geminiService';
  ```
- **Proposed Imports**:
  ```typescript
  import { analyzeProductImage } from './services/geminiService';
  import { generateOpenAIImage } from './services/openaiService';
  ```
- **Current Invocation**:
  ```typescript
  const promises = styles.map((style) =>
    generateSocialImage(base64Image, analysis, style, prefs)
  );
  ```
- **Proposed Invocation**:
  ```typescript
  const promises = styles.map((style) =>
    generateOpenAIImage(base64Image, analysis, style, prefs)
  );
  ```

---

## 🔧 Component Level Implementation Detail

### 🎨 [NEW] `services/openaiService.ts`
We will create a lightweight, stateless client-side service layer. It will:
1. Parse the user's `aspectRatio` preference into GPT Image supported size parameters (e.g., `1024x1024` for 1:1, `1536x1024` for 16:9, `1024x1536` for 9:16).
2. Convert the input base64 product image string into a `Blob` and format it for `multipart/form-data` upload.
3. Structure a professional prompt using the detailed `AnalysisResult` (colors, textures, composition, lighting) and active user `VisualPreferences`.
4. Fire a secure POST request directly to the `/v1/images/edits` endpoint with the model set to `gpt-image-1` (or `gpt-image-2`) and `response_format: 'b64_json'`.
5. Return the completed base64 image data to update the progressive `ImageGrid` smoothly.

---

## 🚀 Step-by-Step Execution Workplan

### Phase 1: Environment Injection
- [ ] Add `OPENAI_API_KEY` to `.env.local` and `.env.example`.
- [ ] Expose `process.env.OPENAI_API_KEY` in `vite.config.ts`.

### Phase 2: Create the OpenAI Service Layer
- [ ] Create `services/openaiService.ts`.
- [ ] Implement base64-to-blob conversion.
- [ ] Implement the `multipart/form-data` fetch logic pointing to `https://api.openai.com/v1/images/edits`.

### Phase 3: Refactor the Main Controller (`App.tsx`)
- [ ] Swap generation imports to link our brand-new `generateOpenAIImage` engine.
- [ ] Adjust progress state tracking and handle OpenAI-specific response structures.

### Phase 4: Verification and Bundler Validation
- [ ] Run `npm run build` locally to ensure there are no compilation or typing issues.
- [ ] Launch `npm run dev` and smoke test the entire parallel generation pipeline.
