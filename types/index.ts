export interface LifestyleFactors {
  sunExposure: 'low' | 'medium' | 'high';
  smoking: 'no' | 'yes';
  alcohol: 'low' | 'moderate' | 'heavy';
  sleep: 'poor' | 'okay' | 'good';
}

export interface GenerationSettings extends LifestyleFactors {
  currentAge: number;
  yearsForward: 10 | 20 | 30;
}

export interface UserProfile {
  credits: number;
  hasUsedFreeGeneration: boolean;
  canGenerate: boolean;
}

export interface GenerationResult {
  imageUrl: string;
  credits: number;
  hasUsedFreeGeneration: boolean;
}

export type PricingTier = 'starter' | 'popular' | 'best_value';

export interface TierInfo {
  name: string;
  price: string;
  credits: number;
  pricePerGeneration: string;
  highlighted?: boolean;
}

export const PRICING_TIERS: Record<PricingTier, TierInfo> = {
  starter: {
    name: 'Starter',
    price: '$1.99',
    credits: 8,
    pricePerGeneration: '$0.25'
  },
  popular: {
    name: 'Popular',
    price: '$4.99',
    credits: 18,
    pricePerGeneration: '$0.28',
    highlighted: true
  },
  best_value: {
    name: 'Best Value',
    price: '$9.99',
    credits: 50,
    pricePerGeneration: '$0.20'
  }
};
