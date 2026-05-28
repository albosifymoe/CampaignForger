
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, GenerationStyle, VisualPreferences } from "../types";

const MODEL_TEXT = 'gemini-3-flash-preview';

// Create a new GoogleGenAI instance right before making an API call to ensure it uses the most up-to-date API key.
export async function analyzeProductImage(base64Image: string): Promise<AnalysisResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  const response = await ai.models.generateContent({
    model: MODEL_TEXT,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image,
          },
        },
        {
          text: `You are a world-class Creative Director for a top ad agency. 
          Analyze this product photo. 
          1. Identify product type. 
          2. Categorize it (food_beverage, tech_electronics, beauty_fashion, home_lifestyle, or other). 
          3. Determine its visual DNA (colors, materials, packaging).
          4. Create a 'Creative Direction' JSON block. 
             - lightingMood: define a specific lighting style used in high-end ads for this category (e.g., 'Diffused Morning Light' for home, 'Chiaroscuro' for premium spirits, 'Neon Accents' for gaming tech).
             - texturePalette: complementary materials for the environment (e.g., 'Rough Oak and Slate' or 'Polished Glass and Anodized Aluminum').
             - backgroundStyle: the specific setting (e.g., 'Minimalist Loft' or 'High-End Boutique Lab').
             - compositionRule: a photography rule (e.g., 'Rule of Thirds with Bokeh' or 'Deep Depth of Field').
          Return as JSON.`,
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          productType: { type: Type.STRING },
          category: { type: Type.STRING, enum: ['food_beverage', 'tech_electronics', 'beauty_fashion', 'home_lifestyle', 'other'] },
          colors: { type: Type.ARRAY, items: { type: Type.STRING } },
          packagingStyle: { type: Type.STRING },
          targetAudience: { type: Type.STRING },
          visualCues: { type: Type.STRING },
          creativeDirection: {
            type: Type.OBJECT,
            properties: {
              lightingMood: { type: Type.STRING },
              texturePalette: { type: Type.STRING },
              backgroundStyle: { type: Type.STRING },
              compositionRule: { type: Type.STRING }
            },
            required: ["lightingMood", "texturePalette", "backgroundStyle", "compositionRule"]
          }
        },
        required: ["productType", "category", "colors", "packagingStyle", "targetAudience", "visualCues", "creativeDirection"],
      },
    },
  });

  return JSON.parse(response.text || '{}');
}


