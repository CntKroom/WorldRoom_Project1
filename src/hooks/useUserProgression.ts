/**
 * User Progression Hook
 * Calculates user level, rank, XP progress, and bonus coins from total XP
 */

import { useMemo } from "react";
import {
  type UserProgression,
  type LevelBonus,
  type UserRank,
  RANKS,
  getRankFromLevel,
  getLevelFromXp,
  getXpForLevel,
  getBonusCoinsForLevel,
  bonusCoinsPerLevel,
} from "@/lib/progression";

/**
 * Hook to calculate user progression from total XP
 */
export const useUserProgression = (totalXp: number = 0): UserProgression => {
  return useMemo(() => {
    const level = getLevelFromXp(totalXp);
    const rank = getRankFromLevel(level);
    const isMaxLevel = level >= 100;
    
    const xpForCurrentLevel = getXpForLevel(level);
    const xpForNextLevel = isMaxLevel ? xpForCurrentLevel : getXpForLevel(level + 1);
    
    const xpInCurrentLevel = totalXp - xpForCurrentLevel;
    const xpNeededForNextLevel = xpForNextLevel - xpForCurrentLevel;
    
    const progressPercent = isMaxLevel 
      ? 100 
      : Math.min(100, Math.floor((xpInCurrentLevel / xpNeededForNextLevel) * 100));

    const bonusCoins = bonusCoinsPerLevel[level - 1] || { coinsForLevel: 0, cumulativeCoins: 0 };

    return {
      level,
      rank,
      currentXp: totalXp,
      xpForCurrentLevel,
      xpForNextLevel,
      progressPercent,
      isMaxLevel,
      bonusCoins,
    };
  }, [totalXp]);
};

// Re-export utilities for convenience
export {
  type UserProgression,
  type LevelBonus,
  type UserRank,
  RANKS,
  getRankFromLevel,
  getLevelFromXp,
  getXpForLevel,
  getBonusCoinsForLevel,
  bonusCoinsPerLevel,
};
