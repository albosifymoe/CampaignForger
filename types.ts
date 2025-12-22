
export interface GeneratedImage {
  id: string;
  url: string;
  style: string;
  description: string;
}

export interface VisualPreferences {
  primaryColor: string;
  secondaryColor: string;
  theme: 'default' | 'modern_tech' | 'warm_lifestyle' | 'minimal_clean' | 'bold_vibrant' | 'luxury_premium';
  aspectRatio: '1:1' | '4:5' | '9:16' | '16:9';
  imageSize: '1K' | '2K' | '4K';
  mood: number; // 0 (Calm) to 100 (Energetic)
  propsDensity: 'minimal' | 'moderate' | 'rich';
}

export interface AnalysisResult {
  productType: string;
  category: 'food_beverage' | 'tech_electronics' | 'beauty_fashion' | 'home_lifestyle' | 'other';
  colors: string[];
  packagingStyle: string;
  targetAudience: string;
  visualCues: string;
  creativeDirection: {
    lightingMood: string;
    texturePalette: string;
    backgroundStyle: string;
    compositionRule: string;
  };
}

export enum GenerationStyle {
  LIFESTYLE = 'Lifestyle Context',
  IN_ACTION = 'In-Action Usage',
  POV = 'POV Hand-Held',
  FLAT_LAY = 'Creative Flat Lay'
}
