# CampaignForger Technical Documentation

## 1. Google Gemini Service Integration

### Overview

The `geminiService.ts` file uses the **Google GenAI SDK** (`@google/genai`) to interact with Google's Gemini API. It implements two main functions:

1. **`analyzeProductImage`** - For image analysis
2. **`generateSocialImage`** - For image generation

### API Connection Details

#### **Authentication**
- **Line 10 & 74**: Creates a `GoogleGenAI` instance with API key from environment variable
- Uses `process.env.API_KEY` (configured in your `.env.local`)
- A new instance is created for each API call to ensure fresh API key usage

#### **Models Used**
- **Line 5**: `gemini-3-flash-preview` - For text/analysis tasks
- **Line 6**: `gemini-3-pro-image-preview` - For image generation tasks

### 1. Image Analysis Endpoint

**Function**: `analyzeProductImage`

**Endpoint Called**: `ai.models.generateContent()`

**What it does**:
- Sends the product image (base64) to Gemini's **multimodal content generation endpoint**
- Uses the **text model** (`gemini-3-flash-preview`) with vision capabilities
- Analyzes the image and returns structured JSON

**Request Structure**:
```typescript
{
  model: 'gemini-3-flash-preview',
  contents: {
    parts: [
      { inlineData: { mimeType: 'image/jpeg', data: base64Image } },  // Image input
      { text: "..." }  // Analysis prompt
    ]
  },
  config: {
    responseMimeType: "application/json",  // Forces JSON response
    responseSchema: { ... }  // Defines expected structure
  }
}
```

**Response Schema**:
Returns structured data including:
- Product type and category
- Colors and packaging style
- Target audience
- Creative direction (lighting, textures, background, composition)

### 2. Image Generation Endpoint

**Function**: `generateSocialImage`

**Endpoint Called**: `ai.models.generateContent()`

**What it does**:
- Sends the original product image + detailed creative prompt
- Uses the **image generation model** (`gemini-3-pro-image-preview`)
- Generates a new marketing image based on style preferences

**Request Structure**:
```typescript
{
  model: 'gemini-3-pro-image-preview',
  contents: {
    parts: [
      { inlineData: { mimeType: 'image/jpeg', data: base64Image } },  // Reference image
      { text: prompt }  // Creative direction prompt
    ]
  },
  config: {
    imageConfig: {
      aspectRatio: prefs.aspectRatio,  // e.g., "16:9", "1:1"
      imageSize: "1K"  // Image resolution
    }
  }
}
```

**Response Handling**:
- Extracts the generated image from `response.candidates[0].content.parts`
- Returns as base64 data URL: `data:image/png;base64,${data}`

---

## 2. High-Level Architecture Overview

### 🏗️ Architecture Summary

CampaignForger is a **single-page React application** that transforms product photos into professional marketing campaign assets using Google's Gemini AI. It follows a **linear pipeline architecture** with clear separation of concerns.

### 📊 Data Flow Pipeline

Here's the complete journey from upload to download:

```
1. IMAGE UPLOAD
   ↓
2. BASE64 CONVERSION
   ↓
3. AI ANALYSIS (Gemini Flash)
   ↓
4. CREATIVE GENERATION (Gemini Pro Image) × 4 styles
   ↓
5. DISPLAY & DOWNLOAD
```

### 🔄 Detailed Data Flow

#### **Phase 1: Image Upload & Preparation**
**Component**: `UploadArea.tsx`

**What happens**:
1. User uploads image via drag-and-drop or file picker
2. `FileReader` converts image to base64 data URL
3. Base64 string is split: display preview uses full data URL, API calls use base64-only portion
4. Callback fires: `onImageSelected(base64.split(',')[1])` → sends to `App.tsx`

**State changes**:
- `preview` (local) → Shows image preview
- `base64Image` (App) → Stores base64 for API calls

#### **Phase 2: Analysis Request**
**Component**: `App.tsx` (orchestrator)

**Trigger**: User clicks "Generate Campaign Pack" button

**What happens**:
1. **API Key Check**: Validates Gemini API key via `window.aistudio` interface
2. **State Reset**: Clears previous results, sets `isAnalyzing = true`
3. **Analysis Call**:
   ```typescript
   const analysis = await analyzeProductImage(base64Image);
   ```

**Service**: `geminiService.ts` → `analyzeProductImage()`

**API Call Details**:
- **Endpoint**: `ai.models.generateContent()`
- **Model**: `gemini-3-flash-preview` (text/vision model)
- **Input**: Base64 image + analysis prompt
- **Output**: Structured JSON with:
  - Product type & category
  - Color palette
  - Target audience
  - **Creative direction** (lighting, textures, background, composition rules)

#### **Phase 3: Image Generation Loop**
**Component**: `App.tsx`

**What happens**:
1. **Style Array**: Defines 4 generation styles:
   - Lifestyle Context
   - POV Hand-Held
   - In-Action Usage
   - Creative Flat Lay

2. **Sequential Generation**: For each style:
   - Update progress bar
   - Call generation service:
     ```typescript
     const url = await generateSocialImage(
       base64Image,    // Original product image
       analysis,       // AI analysis results
       style,          // Current style
       prefs           // User preferences from controls
     );
     ```
   - Create `GeneratedImage` object
   - Add to state immediately: Progressive display

**Service**: `geminiService.ts` → `generateSocialImage()`

**API Call Details**:
- **Endpoint**: `ai.models.generateContent()`
- **Model**: `gemini-3-pro-image-preview` (image generation model)
- **Input**:
  - Reference image (base64)
  - Detailed creative prompt combining:
    - Analysis results (product type, category, colors)
    - User preferences (theme, colors, mood, props density)
    - Style-specific instructions
    - Aspect ratio config
- **Output**: Base64-encoded PNG image

#### **Phase 4: Display & State Management**
**Component**: `ImageGrid.tsx`

**What happens**:
1. **Progressive Rendering**: Images appear as they're generated
2. **Grid Display**:
   - 2×2 grid on mobile, 4-column on desktop
   - Animated entrance (Framer Motion)
   - Hover effects with style badges
   - Download buttons

**Loading States**:
- **Empty**: Shows 4 placeholder slots with style labels
- **Loading**: Shimmer skeletons with pulsing icons
- **Partial**: Shows generated images + loading placeholders for remaining

#### **Phase 5: Download**
**Component**: `ImageGrid.tsx` → `handleDownload()`

**What happens**:
1. **Filename Generation**: `campaignforger-${style}.png`
2. **Base64 → Blob Conversion**:
   - Extract base64 data from data URL
   - Decode with `atob()`
   - Convert to `Uint8Array`
   - Create PNG blob
3. **Download Strategy** (two-tier fallback):
   - **Primary**: File System Access API (Opens native "Save As" dialog)
   - **Fallback**: Anchor download (Creates temporary blob URL)

### 🧩 Component Responsibilities

#### **`App.tsx`** - Main Orchestrator
**Role**: Application shell & workflow coordinator
**Responsibilities**:
- State management
- User preference controls
- API key validation
- Orchestrates analysis → generation pipeline
- Progress tracking & error handling
- UI layout

#### **`UploadArea.tsx`** - Image Input
**Role**: File upload & preview
**Responsibilities**:
- Drag-and-drop file handling
- Base64 conversion
- Image preview with 3D tilt effect

#### **`ImageGrid.tsx`** - Results Display
**Role**: Generated asset gallery
**Responsibilities**:
- Grid layout
- Progressive loading states
- Download handling

#### **`geminiService.ts`** - API Layer
**Role**: Google Gemini API integration
**Key Features**:
- Fresh API key retrieval per call
- Structured output via JSON schema (analysis)
- Image config (aspect ratio, size) for generation

#### **`types.ts`** - Type Definitions
**Role**: TypeScript interfaces & enums

### 🎯 Key Architectural Decisions

1. **Single-Page Architecture**: No routing, linear workflow
2. **Progressive Enhancement**: Images appear as generated (not batch)
3. **Client-Side Processing**: All base64 conversion in browser
4. **Direct API Calls**: No backend proxy (API key via environment)
5. **Structured AI Output**: JSON schema for analysis
6. **Graceful Degradation**: File System API → Anchor fallback for downloads
