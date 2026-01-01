/**
 * User Progression Types
 */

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
