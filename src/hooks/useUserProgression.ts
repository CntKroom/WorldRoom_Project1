import { useMemo } from "react";

export interface UserRank {
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
}

export interface UserProgression {
  level: number;
  rank: UserRank;
  currentXp: number;
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  progressPercent: number;
  isMaxLevel: boolean;
}

const RANKS: Record<string, UserRank> = {
  novice: {
    name: "Novice",
    color: "text-slate-400",
    bgColor: "bg-slate-500/20",
    borderColor: "border-slate-400/30",
    glowColor: "shadow-slate-400/20",
  },
  initie: {
    name: "Initié",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/20",
    borderColor: "border-emerald-400/30",
    glowColor: "shadow-emerald-400/20",
  },
  confirme: {
    name: "Confirmé",
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/20",
    borderColor: "border-cyan-400/30",
    glowColor: "shadow-cyan-400/20",
  },
  avance: {
    name: "Avancé",
    color: "text-blue-400",
    bgColor: "bg-blue-500/20",
    borderColor: "border-blue-400/30",
    glowColor: "shadow-blue-400/20",
  },
  elite: {
    name: "Élite",
    color: "text-violet-400",
    bgColor: "bg-violet-500/20",
    borderColor: "border-violet-400/30",
    glowColor: "shadow-violet-400/20",
  },
  maitre: {
    name: "Maître",
    color: "text-purple-400",
    bgColor: "bg-purple-500/20",
    borderColor: "border-purple-400/30",
    glowColor: "shadow-purple-400/20",
  },
  excellence: {
    name: "Excellence",
    color: "text-pink-400",
    bgColor: "bg-pink-500/20",
    borderColor: "border-pink-400/30",
    glowColor: "shadow-pink-400/20",
  },
  prestige: {
    name: "Prestige",
    color: "text-orange-400",
    bgColor: "bg-orange-500/20",
    borderColor: "border-orange-400/30",
    glowColor: "shadow-orange-400/20",
  },
  supreme: {
    name: "Suprême",
    color: "text-amber-400",
    bgColor: "bg-amber-500/20",
    borderColor: "border-amber-400/30",
    glowColor: "shadow-amber-400/20",
  },
  legendaire: {
    name: "Légendaire",
    color: "text-gold",
    bgColor: "bg-gold/20",
    borderColor: "border-gold/30",
    glowColor: "shadow-gold/20",
  },
};

/**
 * Exponential progression with variable growth rate
 * Formula: XP_n = a × r^(n-1) where r decreases from 1.1 to 1.053
 * Total ~775,000 XP (~155,000 coins) to reach level 100
 * 1 coin = 5 XP
 */
const BASE_XP = 50;
const R_START = 1.1;
const R_END = 1.053;
const MAX_LEVEL = 100;

// Precompute cumulative XP thresholds for all levels
const cumulativeXpThresholds: number[] = (() => {
  const thresholds = [0]; // Level 1 requires 0 XP
  let currentXp = BASE_XP;
  let cumulative = 0;
  
  for (let level = 1; level < MAX_LEVEL; level++) {
    cumulative += Math.round(currentXp);
    thresholds.push(cumulative);
    
    // Variable growth rate: linear interpolation from R_START to R_END
    const progress = level / (MAX_LEVEL - 1);
    const r = R_START - progress * (R_START - R_END);
    currentXp *= r;
  }
  
  return thresholds;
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
  if (level >= 91) return RANKS.legendaire;
  if (level >= 81) return RANKS.supreme;
  if (level >= 71) return RANKS.prestige;
  if (level >= 61) return RANKS.excellence;
  if (level >= 51) return RANKS.maitre;
  if (level >= 41) return RANKS.elite;
  if (level >= 31) return RANKS.avance;
  if (level >= 21) return RANKS.confirme;
  if (level >= 11) return RANKS.initie;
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

    return {
      level,
      rank,
      currentXp: totalXp,
      xpForCurrentLevel,
      xpForNextLevel,
      progressPercent,
      isMaxLevel,
    };
  }, [totalXp]);
};

export { RANKS, getXpForLevel, getLevelFromXp, getRankFromLevel };
