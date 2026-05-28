<div align="center">
  <img src="docs/assets/campaign_forger_showcase.png" alt="CampaignForger Showcase Mockup" width="100%" style="border-radius: 12px; margin-bottom: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.5);" />

  # ⚡ CampaignForger

  ### Transform Product Photos into High-End Marketing Assets in Seconds using OpenAI Vision & GPT-Image-1
  
  [![React](https://img.shields.io/badge/React-19.2-0052cc?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
  [![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite)](https://vite.dev/)
  [![OpenAI](https://img.shields.io/badge/OpenAI-GPT--Image--1-00A67E?style=for-the-badge&logo=openai)](https://openai.com/)

  <p align="center">
    <strong>CampaignForger</strong> is a premium, single-page application engineered to revolutionize commercial product photography. By combining advanced OpenAI Vision (<code>gpt-4o-mini</code>) and the multimodal autoregressive <code>gpt-image-1</code> edits engine, it generates 4 concurrent, professional marketing campaign assets in parallel in less than 15 seconds.
  </p>
</div>

---

## ✨ Features

- **⚡ Blazing Fast Parallel Generation**: Fires 4 concurrent asynchronous API calls to process marketing angles in parallel. Achieves full campaign rendering in **~12–15 seconds** compared to typical sequential pipelines (~1 minute).
- **🌌 "Midnight Glass" Premium Theme**: A sleek, custom design system built with custom SATOSHI & CLASH DISPLAY typography, deep `#050510` void backgrounds, glassmorphic obsidian card containers, and soft neon-violet/blue accents.
- **🎨 Comprehensive Campaign Angles**: Generates 4 highly-curated commercial advertising variations from a single product image:
  1. **Lifestyle Context**: Seamlessly integrates the product into organic, aspirational settings.
  2. **POV Hand-Held**: Generates a high-detail close-up held by a consumer with cinematic depth-of-field (bokeh).
  3. **In-Action Usage**: Captures dynamic interaction and high-fidelity movement (splashes, motion).
  4. **Creative Flat Lay**: Arranges a top-down symmetrical aesthetic using natural props and textures.
- **👁️ Deep Product Visual DNA Analysis**: Utilizes `gpt-4o-mini` with strict JSON Schema output to extract product type, natural color schemes, visual cues, target audience, and set the optimal lighting, texture, and composition directives.
- **📂 High-Fidelity Local Downloads**: Integrates the standard web File System Access API with progressive fallback anchors to allow high-speed native file downloads.

---

## 🛠️ Architecture & Data Pipeline

CampaignForger is built as a highly optimized, decoupled single-page application. The entire AI generation pipeline executes client-side through direct secure endpoints:

```mermaid
sequenceDiagram
    autonumber
    actor User as Moe (Creator)
    participant UI as UploadArea & ImageGrid
    participant Vision as OpenAI gpt-4o-mini (Vision)
    participant Generator as OpenAI gpt-image-1 (Edits)

    User->>UI: Drag & Drop Product Photo (.png/.jpg)
    UI->>UI: Convert to Base64 String
    UI->>Vision: Send base64 payload to Vision API
    Note over Vision: High-speed analysis extracts Product type,<br/>colors, cues, packaging & Creative Direction
    Vision-->>UI: Return Strict JSON Schema Result
    UI->>UI: Initialize Shimmer Skeletons for 4 slots
    par Parallel Asset Generation
        UI->>Generator: Generate Lifestyle Image (base64 + prompts)
        UI->>Generator: Generate POV Image (base64 + prompts)
        UI->>Generator: Generate In-Action Image (base64 + prompts)
        UI->>Generator: Generate Flat Lay Image (base64 + prompts)
    end
    Note over Generator: Autoregressive image editing preserves<br/>original product shape, logos & branding
    Generator-->>UI: Return base64 generated images progressively
    UI->>User: Display completed marketing assets in Midnight Glass grid
```

---

## 🚀 Local Development Setup

To run **CampaignForger** on your local machine:

### Prerequisites

- **Node.js**: Ensure you have Node.js installed (v18 or higher recommended).
- **OpenAI API Key**: A valid OpenAI API key is required for Vision analysis and image generation.

### Step-by-Step Installation

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/albosifymoe/CampaignForger.git
   cd CampaignForger
   ```

2. **Install Workspace Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a secure `.env.local` file in the root directory (based on `.env.example`):
   ```bash
   # On Windows PowerShell:
   Copy-Item .env.example .env.local
   ```
   Open [.env.local](.env.local) and add your private OpenAI key:
   ```env
   OPENAI_API_KEY=your-actual-api-key-here
   ```

4. **Launch the Development Server**:
   ```bash
   npm run dev
   ```
   The application will boot up at `http://localhost:3000`.

5. **Build for Production**:
   To bundle the application for production hosting (Vercel, Netlify, or GitHub Pages):
   ```bash
   npm run build
   ```

---

## 📸 Adding Your Own Live Screenshots

Want to showcase your actual running app inside this README? It's incredibly easy:

1. Run the app locally (`npm run dev`) and upload a product.
2. Take a screenshot (on Windows: press `Win + Shift + S` to capture the window).
3. Save the image in your repository under `docs/assets/app_screenshot.png`.
4. Add the image to Git and commit:
   ```bash
   git add docs/assets/app_screenshot.png
   git commit -m "docs: Add actual application screenshot"
   ```
5. You can now reference it anywhere in this README file by adding:
   ```markdown
   ![App Screenshot](docs/assets/app_screenshot.png)
   ```

---

## 🔒 Security & API Safety

Your security is paramount. The `.gitignore` file includes `*.local` rules, ensuring your `.env.local` (containing your private OpenAI API Key) **never** gets tracked or uploaded to GitHub. The project remains fully open-source while keeping your billing safe.

---

<div align="center">
  <p>Created with 💜 by albosifymoe as an elite AI marketing prototype.</p>
</div>
