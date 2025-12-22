
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, GenerationStyle, VisualPreferences } from "../types";

const MODEL_TEXT = 'gemini-3-flash-preview';
const MODEL_IMAGE = 'gemini-3-pro-image-preview';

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

// Create a new GoogleGenAI instance right before making an API call to ensure it uses the most up-to-date API key.
export async function generateSocialImage(
  base64Image: string,
  analysis: AnalysisResult,
  style: GenerationStyle,
  prefs: VisualPreferences
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  const { lightingMood, texturePalette, backgroundStyle, compositionRule } = analysis.creativeDirection;

  // Custom Color Logic
  const primaryColorHint = prefs.primaryColor ? `Use ${prefs.primaryColor} as the dominant accent color.` : `Use the product's natural palette: ${analysis.colors.join(', ')}.`;
  const secondaryColorHint = prefs.secondaryColor ? `Complement with ${prefs.secondaryColor}.` : `Harmonize colors based on the product aesthetic.`;

  // Custom Theme Logic
  let themeAesthetic = '';
  if (prefs.theme === 'default') {
    themeAesthetic = `Aesthetic: ${lightingMood} lighting. Textures: ${texturePalette}. Setting: ${backgroundStyle}.`;
  } else {
    const themeMaps: Record<string, string> = {
      modern_tech: 'Clean, futuristic, high-contrast lighting, brushed metal and glass textures.',
      warm_lifestyle: 'Golden hour warmth, organic textures like wood and linen, cozy home settings.',
      minimal_clean: 'Monochromatic, vast negative space, soft shadows, pristine surfaces.',
      bold_vibrant: 'High energy, saturated colors, hard shadows, dynamic pop-art influences.',
      luxury_premium: 'Dark, sophisticated, dramatic rim lighting, marble and velvet textures.'
    };
    themeAesthetic = themeMaps[prefs.theme];
  }

  // Mood & Props Density
  const moodDescription = prefs.mood > 60 ? 'Dynamic, energetic, sharp angles, and intense lighting.' : 'Serene, calm, soft transitions, and stable balanced compositions.';
  const densityDescription = {
    minimal: 'Empty minimalist environment, focusing purely on the hero product.',
    moderate: 'A few tastefull, high-quality complementary props.',
    rich: 'A lush, detailed scene filled with curated accessories and atmospheric elements.'
  }[prefs.propsDensity];

  let styleSpecifics = '';
  switch (style) {
    case GenerationStyle.LIFESTYLE:
      styleSpecifics = `Professional Lifestyle: Product in context for ${analysis.targetAudience}. Organic and aspirational.`;
      break;
    case GenerationStyle.IN_ACTION:
      styleSpecifics = `In-Action: Candid movement, hands interacting with the ${analysis.productType}. Focus on tactile engagement.`;
      break;
    case GenerationStyle.POV:
      styleSpecifics = `POV: Viewer's perspective holding the product. High bokeh background, extreme detail on the hero.`;
      break;
    case GenerationStyle.FLAT_LAY:
      styleSpecifics = `Flat Lay: Top-down artistic arrangement. Symmetrical and curated.`;
      break;
  }

  const prompt = `A professional commercial campaign asset for ${analysis.productType}. 
  Category: ${analysis.category.replace('_', ' ')}. 
  ${themeAesthetic}
  ${primaryColorHint} ${secondaryColorHint}
  Mood: ${moodDescription}
  Props: ${densityDescription}
  Composition: ${compositionRule}.
  ${styleSpecifics} 
  Maintain the EXACT packaging details and branding from the source image. 
  Output MUST be in ${prefs.aspectRatio} aspect ratio. 
  High-end professional photography. No text, no watermarks.`;

  const response = await ai.models.generateContent({
    model: MODEL_IMAGE,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image,
          },
        },
        { text: prompt },
      ],
    },
    config: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: {
        aspectRatio: prefs.aspectRatio,
        imageSize: prefs.imageSize || '1K'
      }
    },
  });

  let imageUrl = '';
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }
  }

  if (!imageUrl) throw new Error("Creative generation failed.");
  return imageUrl;
}
