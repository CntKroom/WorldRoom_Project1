/**
 * Creator Level Calculations
 */

import type { CreatorProgression, CreatorTier } from "./types";
import { CREATOR_TIERS, TIER_ORDER } from "./tiers";

/**
 * Get the creator's tier based on total coins received
 */
export function getCreatorTier(totalCoinsReceived: number): CreatorTier {
  // Iterate in reverse to find the highest matching tier
  for (let i = TIER_ORDER.length - 1; i >= 0; i--) {
    const tier = TIER_ORDER[i];
    if (totalCoinsReceived >= CREATOR_TIERS[tier].threshold) {
      return tier;
    }
  }
  return "bronze";
}

/**
 * Get the next tier after the current one
 */
export function getNextTier(currentTier: CreatorTier): CreatorTier | null {
  const currentIndex = TIER_ORDER.indexOf(currentTier);
  if (currentIndex === TIER_ORDER.length - 1) {
    return null; // Already at max tier
  }
  return TIER_ORDER[currentIndex + 1];
}

/**
 * Calculate complete creator progression data
 */
export function calculateCreatorProgression(totalCoinsReceived: number): CreatorProgression {
  const currentTierKey = getCreatorTier(totalCoinsReceived);
  const currentTier = CREATOR_TIERS[currentTierKey];
  const nextTierKey = getNextTier(currentTierKey);
  const nextTier = nextTierKey ? CREATOR_TIERS[nextTierKey] : null;
  
  const isMaxTier = nextTier === null;
  
  let progressToNext = 100;
  let coinsToNextTier = 0;
  
  if (!isMaxTier && nextTier) {
    const currentThreshold = currentTier.threshold;
    const nextThreshold = nextTier.threshold;
    const coinsInCurrentTier = totalCoinsReceived - currentThreshold;
    const coinsNeededForTier = nextThreshold - currentThreshold;
    
    progressToNext = Math.min(100, (coinsInCurrentTier / coinsNeededForTier) * 100);
    coinsToNextTier = nextThreshold - totalCoinsReceived;
  }
  
  return {
    currentTier,
    nextTier,
    totalCoinsReceived,
    progressToNext,
    coinsToNextTier,
    isMaxTier,
  };
}
