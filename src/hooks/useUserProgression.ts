import { useMemo } from "react";

export interface UserRank {
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
  textGlow: string;
}

export interface LevelBonus {
  coinsForLevel: number;
  cumulativeCoins: number;
}

export interface UserProgression {
  level: number;
  rank: UserRank;
  currentXp: number;
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  progressPercent: number;
  isMaxLevel: boolean;
  bonusCoins: LevelBonus;
}

const RANKS: Record<string, UserRank> = {
  novice: {
    name: "Novice",
    color: "text-slate-400",
    bgColor: "bg-slate-400/20",
    borderColor: "border-slate-400/30",
    glowColor: "shadow-slate-400/20",
    textGlow: "",
  },
  initie: {
    name: "Initié",
    color: "text-slate-300",
    bgColor: "bg-slate-300/20",
    borderColor: "border-slate-300/30",
    glowColor: "shadow-slate-300/20",
    textGlow: "drop-shadow-[0_0_4px_rgba(203,213,225,0.5)]",
  },
  confirme: {
    name: "Confirmé",
    color: "text-slate-100",
    bgColor: "bg-slate-100/20",
    borderColor: "border-slate-100/30",
    glowColor: "shadow-slate-100/20",
    textGlow: "drop-shadow-[0_0_8px_rgba(241,245,249,0.7)]",
  },
  avance: {
    name: "Avancé",
    color: "text-red-300",
    bgColor: "bg-red-300/20",
    borderColor: "border-red-300/30",
    glowColor: "shadow-red-300/20",
    textGlow: "",
  },
  elite: {
    name: "Élite",
    color: "text-red-400",
    bgColor: "bg-red-400/20",
    borderColor: "border-red-400/30",
    glowColor: "shadow-red-400/20",
    textGlow: "drop-shadow-[0_0_4px_rgba(248,113,113,0.5)]",
  },
  maitre: {
    name: "Maître",
    color: "text-red-500",
    bgColor: "bg-red-500/20",
    borderColor: "border-red-500/30",
    glowColor: "shadow-red-500/20",
    textGlow: "drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]",
  },
  excellence: {
    name: "Excellence",
    color: "text-amber-300",
    bgColor: "bg-amber-300/20",
    borderColor: "border-amber-300/30",
    glowColor: "shadow-amber-300/20",
    textGlow: "",
  },
  prestige: {
    name: "Prestige",
    color: "text-amber-400",
    bgColor: "bg-amber-400/20",
    borderColor: "border-amber-400/30",
    glowColor: "shadow-amber-400/20",
    textGlow: "drop-shadow-[0_0_4px_rgba(251,191,36,0.5)]",
  },
  supreme: {
    name: "Suprême",
    color: "text-amber-500",
    bgColor: "bg-amber-500/20",
    borderColor: "border-amber-500/30",
    glowColor: "shadow-amber-500/20",
    textGlow: "drop-shadow-[0_0_8px_rgba(245,158,11,0.7)]",
  },
  legendaire: {
    name: "Légendaire",
    color: "text-gold",
    bgColor: "bg-gold/20",
    borderColor: "border-gold/30",
    glowColor: "shadow-gold/20",
    textGlow: "drop-shadow-[0_0_12px_rgba(212,175,55,0.9)]",
  },
};

/**
 * Custom progression with exponential curve + final jump
 * Levels 1-99: XP_n = 50 × 1.077^(n-1)
 * Level 100: Level 99 XP + 150,000 (special final challenge)
 * 1 coin spent = 5 XP
 */
const BASE_XP = 50;
const GROWTH_RATE = 1.077;
const MAX_LEVEL = 100;
const FINAL_LEVEL_JUMP = 1108000; // Extra XP for level 99→100 to reach ~2,500,000 cumulative

// Bonus coins progression - normalized to reach exactly 25,000 at level 99
const TARGET_COINS_AT_99 = 25000;
const COINS_AT_LEVEL_100 = 25000; // Flat 25,000 coins at level 100
const COINS_GROWTH_RATE = 1.085;
// Precompute cumulative XP thresholds for all levels
const cumulativeXpThresholds: number[] = (() => {
  const thresholds = [0]; // Level 1 requires 0 XP
  let cumulative = 0;
  
  for (let level = 1; level < MAX_LEVEL; level++) {
    let xpForThisLevel: number;
    
    if (level === MAX_LEVEL - 1) {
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

// Precompute bonus coins for each level - normalized to reach exactly 25,000 at level 99
const bonusCoinsPerLevel: LevelBonus[] = (() => {
  const bonuses: LevelBonus[] = [{ coinsForLevel: 0, cumulativeCoins: 0 }]; // Level 1: no bonus
  
  // First, calculate raw exponential values to find the scale factor
  const rawValues: number[] = [];
  for (let level = 2; level <= MAX_LEVEL - 1; level++) {
    rawValues.push(Math.pow(COINS_GROWTH_RATE, level - 2));
  }
  const rawSum = rawValues.reduce((a, b) => a + b, 0);
  const scaleFactor = TARGET_COINS_AT_99 / rawSum;
  
  let cumulative = 0;
  
  // Levels 2 to 99: normalized exponential distribution
  for (let level = 2; level <= MAX_LEVEL - 1; level++) {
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
const getXpForLevel = (level: number): number => {
  if (level <= 1) return 0;
  if (level > MAX_LEVEL) return cumulativeXpThresholds[MAX_LEVEL - 1];
  return cumulativeXpThresholds[level - 1];
};

/**
 * Calculate level from total XP using precomputed thresholds
 */
const getLevelFromXp = (totalXp: number): number => {
  if (totalXp <= 0) return 1;
  
  for (let level = 1; level < MAX_LEVEL; level++) {
    if (cumulativeXpThresholds[level] > totalXp) {
      return level;
    }
  }
  return MAX_LEVEL;
};

/**
 * Get rank based on level
 */
const getRankFromLevel = (level: number): UserRank => {
  if (level >= 90) return RANKS.legendaire;
  if (level >= 80) return RANKS.supreme;
  if (level >= 70) return RANKS.prestige;
  if (level >= 60) return RANKS.excellence;
  if (level >= 50) return RANKS.maitre;
  if (level >= 40) return RANKS.elite;
  if (level >= 30) return RANKS.avance;
  if (level >= 20) return RANKS.confirme;
  if (level >= 10) return RANKS.initie;
  return RANKS.novice;
};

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

    // Get bonus coins for current level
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

/**
 * Get bonus coins for a specific level
 */
export const getBonusCoinsForLevel = (level: number): LevelBonus => {
  if (level < 1) return { coinsForLevel: 0, cumulativeCoins: 0 };
  if (level > MAX_LEVEL) return bonusCoinsPerLevel[MAX_LEVEL - 1];
  return bonusCoinsPerLevel[level - 1];
};

export { RANKS, getXpForLevel, getLevelFromXp, getRankFromLevel, bonusCoinsPerLevel };
