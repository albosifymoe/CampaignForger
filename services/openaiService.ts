import { AnalysisResult, GenerationStyle, VisualPreferences } from "../types";

const MODEL_IMAGE = 'gpt-image-1';

/**
 * Converts a raw base64 string (without data URL headers) into a binary Blob.
 */
function base64ToBlob(base64: string, mimeType: string = 'image/png'): Blob {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mimeType });
}

/**
 * Maps standard visual preference aspect ratios to OpenAI GPT Image supported dimensions.
 */
function mapAspectRatioToSize(aspectRatio: '1:1' | '4:5' | '9:16' | '16:9'): string {
  switch (aspectRatio) {
    case '1:1':
      return '1024x1024';
    case '16:9':
      return '1536x1024';
    case '9:16':
      return '1024x1536';
    case '4:5':
      return '1024x1536'; // Closest portrait ratio supported by gpt-image-1
    default:
      return '1024x1024';
  }
}

/**
 * Maps the UI resolution setting to the gpt-image-1 quality parameter.
 * gpt-image-1 has fixed pixel sizes, so resolution is expressed as rendering fidelity.
 */
function mapImageSizeToQuality(imageSize: '1K' | '2K' | '4K'): string {
  switch (imageSize) {
    case '1K':
      return 'low';
    case '2K':
      return 'medium';
    case '4K':
      return 'high';
    default:
      return 'medium';
  }
}

/**
 * Performs high-speed product vision analysis using OpenAI's gpt-4o-mini model.
 * Enforces a strict JSON Schema output to ensure type-safe parsing.
 */
export async function analyzeProductImageOpenAI(
  base64Image: string,
  customApiKey?: string
): Promise<AnalysisResult> {
  const apiKey = customApiKey || process.env.OPENAI_API_KEY || '';

  if (!apiKey || apiKey === 'YOUR_OPENAI_KEY_HERE') {
    throw new Error("OpenAI API Key is missing. Please add your key to .env.local or enter it in the settings.");
  }

  const prompt = `You are a world-class Creative Director for a top ad agency. 
  Analyze this product photo. 
  1. Identify product type. 
  2. Categorize it (food_beverage, tech_electronics, beauty_fashion, home_lifestyle, or other). 
  3. Determine its visual DNA (colors, materials, packaging).
  4. Create a 'Creative Direction' JSON block. 
     - lightingMood: define a specific lighting style used in high-end ads for this category (e.g., 'Diffused Morning Light' for home, 'Chiaroscuro' for premium spirits, 'Neon Accents' for gaming tech).
     - texturePalette: complementary materials for the environment (e.g., 'Rough Oak and Slate' or 'Polished Glass and Anodized Aluminum').
     - backgroundStyle: the specific setting (e.g., 'Minimalist Loft' or 'High-End Boutique Lab').
     - compositionRule: a photography rule (e.g., 'Rule of Thirds with Bokeh' or 'Deep Depth of Field').
  Return strictly conformant JSON.`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/png;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: "analysis_result",
          strict: true,
          schema: {
            type: "object",
            properties: {
              productType: { type: "string" },
              category: {
                type: "string",
                enum: ["food_beverage", "tech_electronics", "beauty_fashion", "home_lifestyle", "other"]
              },
              colors: {
                type: "array",
                items: { type: "string" }
              },
              packagingStyle: { type: "string" },
              targetAudience: { type: "string" },
              visualCues: { type: "string" },
              creativeDirection: {
                type: "object",
                properties: {
                  lightingMood: { type: "string" },
                  texturePalette: { type: "string" },
                  backgroundStyle: { type: "string" },
                  compositionRule: { type: "string" }
                },
                required: ["lightingMood", "texturePalette", "backgroundStyle", "compositionRule"],
                additionalProperties: false
              }
            },
            required: [
              "productType",
              "category",
              "colors",
              "packagingStyle",
              "targetAudience",
              "visualCues",
              "creativeDirection"
            ],
            additionalProperties: false
          }
        }
      }
    })
  });

  if (!response.ok) {
    const errorDetails = await response.json().catch(() => ({}));
    const errorMessage = errorDetails.error?.message || `HTTP error! status: ${response.status}`;
    throw new Error(`OpenAI Analysis Failed: ${errorMessage}`);
  }

  const result = await response.json();
  const textResponse = result.choices?.[0]?.message?.content;

  if (!textResponse) {
    throw new Error("OpenAI product analysis failed: No description returned.");
  }

  return JSON.parse(textResponse);
}

/**
 * Generates an image using OpenAI's native multimodal autoregressive "gpt-image-1" editing API.
 * This directly uploads the product photo and applies our stylized scene around it.
 */
export async function generateOpenAIImage(
  base64Image: string,
  analysis: AnalysisResult,
  style: GenerationStyle,
  prefs: VisualPreferences,
  customApiKey?: string
): Promise<string> {
  const apiKey = customApiKey || process.env.OPENAI_API_KEY || '';

  if (!apiKey || apiKey === 'YOUR_OPENAI_KEY_HERE') {
    throw new Error("OpenAI API Key is missing. Please add your key to .env.local or enter it in the settings.");
  }

  const { lightingMood, texturePalette, backgroundStyle, compositionRule } = analysis.creativeDirection;

  // Colors Logic
  const primaryColorHint = prefs.primaryColor ? `Use ${prefs.primaryColor} as the dominant accent color.` : `Use the product's natural colors: ${analysis.colors.join(', ')}.`;
  const secondaryColorHint = prefs.secondaryColor ? `Complement with ${prefs.secondaryColor}.` : `Harmonize colors based on the product aesthetic.`;

  // Campaign Theme Logic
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
    moderate: 'A few tasteful, high-quality complementary props.',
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

  // Combine prompt
  const prompt = `A professional commercial campaign asset for ${analysis.productType}. 
  Category: ${analysis.category.replace('_', ' ')}. 
  ${themeAesthetic}
  ${primaryColorHint} ${secondaryColorHint}
  Mood: ${moodDescription}
  Props: ${densityDescription}
  Composition: ${compositionRule}.
  ${styleSpecifics} 
  Maintain the EXACT packaging details, labels, text, branding, and shape of the original product image.
  Do not distort the main product. High-end professional photography. No watermarks, no added text.`;

  // Prepare FormData for multipart/form-data submission
  const imageBlob = base64ToBlob(base64Image, 'image/png');
  const formData = new FormData();
  formData.append('model', MODEL_IMAGE);
  formData.append('image', imageBlob, 'product.png');
  formData.append('prompt', prompt);
  formData.append('size', mapAspectRatioToSize(prefs.aspectRatio));
  formData.append('quality', mapImageSizeToQuality(prefs.imageSize));

  const response = await fetch('https://api.openai.com/v1/images/edits', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`
    },
    body: formData
  });

  if (!response.ok) {
    const errorDetails = await response.json().catch(() => ({}));
    const errorMessage = errorDetails.error?.message || `HTTP error! status: ${response.status}`;
    console.error('OpenAI API Error details:', errorDetails);
    throw new Error(`OpenAI Generation Failed: ${errorMessage}`);
  }

  const result = await response.json();
  const base64Data = result.data?.[0]?.b64_json;

  if (!base64Data) {
    throw new Error("OpenAI GPT Image generation failed: No image data returned.");
  }

  return `data:image/png;base64,${base64Data}`;
}
