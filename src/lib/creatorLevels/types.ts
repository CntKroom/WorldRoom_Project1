/**
 * Creator Level System Types
 */

export type CreatorTier = 'bronze' | 'silver' | 'gold' | 'diamond';

export interface CreatorLevel {
  tier: CreatorTier;
  name: string;
  nameFr: string;
  threshold: number;
  color: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
  textGlow: string;
  icon: string; // Lucide icon name
}

export interface CreatorProgression {
  currentTier: CreatorLevel;
  nextTier: CreatorLevel | null;
  totalCoinsReceived: number;
  progressToNext: number; // 0-100
  coinsToNextTier: number;
  isMaxTier: boolean;
}
