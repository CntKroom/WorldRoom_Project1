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
 * Calculate XP required to reach a specific level
 * Formula: XP = 75 * (level - 1)^2
 * This gives ~735,000 XP (147,000 coins) to reach level 100
 */
const getXpForLevel = (level: number): number => {
  if (level <= 1) return 0;
  return 75 * Math.pow(level - 1, 2);
};

/**
 * Calculate level from total XP
 * Inverse of getXpForLevel: level = floor(sqrt(xp / 75)) + 1
 */
const getLevelFromXp = (totalXp: number): number => {
  if (totalXp <= 0) return 1;
  const level = Math.floor(Math.sqrt(totalXp / 75)) + 1;
  return Math.min(level, 100);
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
