import { useMemo } from "react";

export interface UserRank {
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
  textGlow: string;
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
 * Exponential progression with variable growth rate
 * Formula: XP_n = a × r^(n-1) where r decreases from 1.1 to 1.053
 * Total ~750,000 XP (150,000 coins) to reach level 100
 * 1 coin spent = 5 XP
 */
const BASE_XP = 375;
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
