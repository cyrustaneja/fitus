// ================================================================
// FitUs Biomarker & Micronutrient Optimization Engine
// 100% Deterministic Rules Matrix for Blood Markers & Lab Reports
// ================================================================

export type BiomarkerType =
  | 'vitamin_d'
  | 'vitamin_b12'
  | 'iron_ferritin'
  | 'fasting_glucose'
  | 'thyroid_tsh'
  | 'lipid_cholesterol'
  | 'general_inflammation';

export interface BiomarkerFinding {
  type: BiomarkerType;
  status: 'low' | 'high' | 'suboptimal';
  userNotes?: string;
}

export interface MicronutrientAdvice {
  biomarker: BiomarkerType;
  title: string;
  badge: string;
  focusFoods: string[];
  lifestyleAction: string;
  caution: string;
  macroMicroAdjustment: string;
}

// ─── Deterministic Nutritional Knowledge Matrix ───────────────────────────────

const BIOMARKER_MATRIX: Record<BiomarkerType, MicronutrientAdvice> = {
  vitamin_d: {
    biomarker: 'vitamin_d',
    title: 'Vitamin D3 Optimization',
    badge: '☀️ Low Vit D Detected',
    focusFoods: ['Fortified Milk/Curd', 'Egg Yolks', 'Mushrooms exposed to UV', 'Fatty Fish (Salmon/Mackerel)'],
    lifestyleAction: 'Get 15–20 mins of direct morning sunlight (between 8:00 AM – 10:30 AM).',
    caution: 'Low Vit D impairs calcium absorption and slows muscle protein synthesis.',
    macroMicroAdjustment: 'Pair dietary fats with fat-soluble Vit D sources for optimal bioavailability.',
  },
  vitamin_b12: {
    biomarker: 'vitamin_b12',
    title: 'Vitamin B12 & Energy Metabolism',
    badge: '⚡ Low B12 Focus',
    focusFoods: ['Fortified Nutritional Yeast', 'Greek Yogurt', 'Paneer', 'Eggs', 'Lean Poultry/Fish'],
    lifestyleAction: 'Take your B12 supplement with your morning breakfast meal for best absorption.',
    caution: 'Low B12 directly causes fatigue, brain fog, and reduced workout stamina.',
    macroMicroAdjustment: 'Ensure minimum 1.6g/kg protein intake to support red blood cell replenishment.',
  },
  iron_ferritin: {
    biomarker: 'iron_ferritin',
    title: 'Iron & Ferritin (Oxygen Transport)',
    badge: '🥬 Iron & Ferritin Boost',
    focusFoods: ['Spinach & Methi', 'Beetroot', 'Black Chana & Lentils', 'Pumpkin Seeds', 'Pomegranate'],
    lifestyleAction: 'Squeeze fresh lemon (Vitamin C) on all lentil/spinach dishes to triple non-heme iron absorption.',
    caution: 'Avoid drinking Chai, Coffee, or Green Tea within 1 hour of iron-rich meals (tannins block absorption).',
    macroMicroAdjustment: 'Include Vitamin C source (amla, lemon, bell peppers) in lunch and dinner.',
  },
  fasting_glucose: {
    biomarker: 'fasting_glucose',
    title: 'Blood Sugar & Insulin Sensitivity',
    badge: '📉 Glycemic Control',
    focusFoods: ['Steel-cut Oats', 'Quinoa', 'Chia Seeds', 'Apple Cider Vinegar', 'High-Fiber Vegetables'],
    lifestyleAction: 'Do a 10-minute casual brisk walk immediately following lunch and dinner.',
    caution: 'Avoid isolated high-glycemic carbohydrates on an empty stomach.',
    macroMicroAdjustment: 'Shift carb distribution: 60% of daily carbs around workouts, higher fiber floor (+35g/day).',
  },
  thyroid_tsh: {
    biomarker: 'thyroid_tsh',
    title: 'Thyroid & Basal Metabolic Health',
    badge: '🦋 Thyroid Pacing',
    focusFoods: ['Brazil Nuts (Selenium)', 'Iodized Salt', 'Whole Eggs', 'Roasted Chana', 'Yogurt'],
    lifestyleAction: 'Maintain strictly regular meal timings — avoid irregular prolonged fasting windows.',
    caution: 'Severe calorie deficits crash T3 thyroid conversion. Keep deficit conservative (max 15–20%).',
    macroMicroAdjustment: 'Do NOT cut carbohydrates below 120g/day to prevent metabolic slowdown.',
  },
  lipid_cholesterol: {
    biomarker: 'lipid_cholesterol',
    title: 'Lipid Profile & Cardiovascular Health',
    badge: '❤️ Heart-Healthy Lipids',
    focusFoods: ['Walnuts & Almonds', 'Extra Virgin Olive Oil', 'Oats / Beta-glucan', 'Flaxseeds', 'Avocado'],
    lifestyleAction: 'Hit 8,000+ daily steps consistently for HDL optimization.',
    caution: 'Limit deep-fried foods and trans fats from commercial bakery products.',
    macroMicroAdjustment: 'Cap saturated fats at <7% of total daily calories, replace with MUFA/PUFA.',
  },
  general_inflammation: {
    biomarker: 'general_inflammation',
    title: 'Anti-Inflammatory & Recovery',
    badge: '🌿 Anti-Inflammatory',
    focusFoods: ['Turmeric with Black Pepper', 'Ginger', 'Green Tea', 'Berries', 'Dark Leafy Greens'],
    lifestyleAction: 'Prioritize 7.5+ hours of uninterrupted sleep for systemic recovery.',
    caution: 'High systemic stress impairs fat oxidation and triggers water retention.',
    macroMicroAdjustment: 'Increase hydration to 3.5L/day + electrolyte balance.',
  },
};

// ─── Free-Text Lab Note Parser (Zero Hallucination Rules Engine) ──────────────

export function parseBiomarkerNotes(text: string): BiomarkerFinding[] {
  if (!text || typeof text !== 'string') return [];
  const lower = text.toLowerCase();
  const findings: BiomarkerFinding[] = [];

  if (lower.includes('vit d') || lower.includes('vitamin d') || lower.includes('d3') || lower.includes('sunlight')) {
    findings.push({ type: 'vitamin_d', status: 'low', userNotes: text.slice(0, 100) });
  }

  if (lower.includes('b12') || lower.includes('cobalamin') || lower.includes('vitamin b')) {
    findings.push({ type: 'vitamin_b12', status: 'low', userNotes: text.slice(0, 100) });
  }

  if (lower.includes('iron') || lower.includes('ferritin') || lower.includes('hemoglobin') || lower.includes('hb ') || lower.includes('anemic') || lower.includes('anaemia')) {
    findings.push({ type: 'iron_ferritin', status: 'low', userNotes: text.slice(0, 100) });
  }

  if (lower.includes('sugar') || lower.includes('glucose') || lower.includes('hba1c') || lower.includes('diabetes') || lower.includes('insulin')) {
    findings.push({ type: 'fasting_glucose', status: 'high', userNotes: text.slice(0, 100) });
  }

  if (lower.includes('thyroid') || lower.includes('tsh') || lower.includes('hypothyroid')) {
    findings.push({ type: 'thyroid_tsh', status: 'suboptimal', userNotes: text.slice(0, 100) });
  }

  if (lower.includes('cholesterol') || lower.includes('triglyceride') || lower.includes('lipid') || lower.includes('ldl')) {
    findings.push({ type: 'lipid_cholesterol', status: 'high', userNotes: text.slice(0, 100) });
  }

  return findings;
}

// ─── Get Actionable Advice for Detected Biomarkers ────────────────────────────

export function getBiomarkerAdvices(findings: BiomarkerFinding[]): MicronutrientAdvice[] {
  const uniqueTypes = Array.from(new Set(findings.map((f) => f.type)));
  return uniqueTypes.map((type) => BIOMARKER_MATRIX[type]).filter(Boolean);
}
