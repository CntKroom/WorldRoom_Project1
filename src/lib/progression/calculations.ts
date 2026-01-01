/**
 * Progression Calculations
 * XP thresholds and bonus coins calculations
 */

import { MAX_USER_LEVEL } from "@/lib/constants";
import type { LevelBonus } from "./types";

// ============ XP Progression Constants ============
const BASE_XP = 50;
const GROWTH_RATE = 1.08;
const FINAL_LEVEL_JUMP = 1108000; // Extra XP for level 99→100 (total: ~1,201,000)

// ============ Bonus Coins Constants ============
const TARGET_COINS_AT_99 = 25000;
const COINS_AT_LEVEL_100 = 25000;
const COINS_GROWTH_RATE = 1.085;

// ============ Precomputed XP Thresholds ============
export const cumulativeXpThresholds: number[] = (() => {
  const thresholds = [0]; // Level 1 requires 0 XP
  let cumulative = 0;
  
  for (let level = 1; level < MAX_USER_LEVEL; level++) {
    let xpForThisLevel: number;
    
    if (level === MAX_USER_LEVEL - 1) {
      // Level 99→100: add final jump
      const baseXp = Math.round(BASE_XP * Math.pow(GROWTH_RATE, level - 1));
      xpForThisLevel = baseXp + FINAL_LEVEL_JUMP;
    } else {
      xpForThisLevel = Math.round(BASE_XP * Math.pow(GROWTH_RATE, level - 1));
    }
    
    cumulative += xpForThisLevel;
    thresholds.push(cumulative);
  }
  
  return thresholds;
})();

// ============ Precomputed Bonus Coins ============
export const bonusCoinsPerLevel: LevelBonus[] = (() => {
  const bonuses: LevelBonus[] = [{ coinsForLevel: 0, cumulativeCoins: 0 }];
  
  // Calculate raw exponential values to find the scale factor
  const rawValues: number[] = [];
  for (let level = 2; level <= MAX_USER_LEVEL - 1; level++) {
    rawValues.push(Math.pow(COINS_GROWTH_RATE, level - 2));
  }
  const rawSum = rawValues.reduce((a, b) => a + b, 0);
  const scaleFactor = TARGET_COINS_AT_99 / rawSum;
  
  let cumulative = 0;
  
  // Levels 2 to 99: normalized exponential distribution
  for (let level = 2; level <= MAX_USER_LEVEL - 1; level++) {
    const coinsForLevel = Math.round(Math.pow(COINS_GROWTH_RATE, level - 2) * scaleFactor);
    cumulative += coinsForLevel;
    bonuses.push({ coinsForLevel, cumulativeCoins: cumulative });
  }
  
  // Level 100: flat 25,000 coins
  cumulative += COINS_AT_LEVEL_100;
  bonuses.push({ coinsForLevel: COINS_AT_LEVEL_100, cumulativeCoins: cumulative });
  
  return bonuses;
})();

/**
 * Get cumulative XP required to reach a specific level
 */
export const getXpForLevel = (level: number): number => {
  if (level <= 1) return 0;
  if (level > MAX_USER_LEVEL) return cumulativeXpThresholds[MAX_USER_LEVEL - 1];
  return cumulativeXpThresholds[level - 1];
};

/**
 * Calculate level from total XP using precomputed thresholds
 */
export const getLevelFromXp = (totalXp: number): number => {
  if (totalXp <= 0) return 1;
  
  for (let level = 1; level < MAX_USER_LEVEL; level++) {
    if (cumulativeXpThresholds[level] > totalXp) {
      return level;
    }
  }
  return MAX_USER_LEVEL;
};

/**
 * Get bonus coins for a specific level
 */
export const getBonusCoinsForLevel = (level: number): LevelBonus => {
  if (level < 1) return { coinsForLevel: 0, cumulativeCoins: 0 };
  if (level > MAX_USER_LEVEL) return bonusCoinsPerLevel[MAX_USER_LEVEL - 1];
  return bonusCoinsPerLevel[level - 1];
};
