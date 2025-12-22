# CampaignForger Architecture

## 🏗️ High-Level Flow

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

## 📂 File Structure

| File               | Purpose        | Key Responsibilities                                        |
| :----------------- | :------------- | :---------------------------------------------------------- |
| `App.tsx`          | **Controller** | State, API Keys, Workflow orchestration, Layout.            |
| `geminiService.ts` | **Service**    | `analyzeProductImage` (Flash), `generateSocialImage` (Pro). |
| `UploadArea.tsx`   | **Input**      | Drag & Drop, Preview, Base64 conversion.                    |
| `ImageGrid.tsx`    | **View**       | Displays grid, handles progressive loading & downloads.     |
| `types.ts`         | **Model**      | `VisualPreferences`, `AnalysisResult`, `GeneratedImage`.    |

## 🔄 Core Pipeline

1.  **Ingestion**: `UploadArea` converts file → Base64 → `App.tsx`.
2.  **Analysis**: `geminiService` calls `gemini-3-flash-preview` to extract product details & creative direction (JSON).
3.  **Distribution**: `App.tsx` triggers 4 **parallel** async calls to `geminiService`.
4.  **Generation**: Each call hits `gemini-3-pro-image-preview` with specific style prompt + analysis context.
5.  **Rendering**: Images settle into `ImageGrid` slots as they complete (Race-to-finish).

## 🛠 Key Components

### `geminiService.ts`
- **Instance**: Creates new `GoogleGenAI` instance per call (stateless).
- **Schema**: Uses `responseSchema` to force strict JSON from Analysis model.
- **Config**: Sets `imageConfig` (aspectRatio, 1K res) for Generation model.

### `ImageGrid.tsx`
- **States**: Empty → Loading (Shimmer) → Loaded.
- **Downloads**: Tries **File System Access API** first (User picks location), falls back to Anchor tag.
