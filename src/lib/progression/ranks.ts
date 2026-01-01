/**
 * User Rank Definitions
 * Defines rank tiers based on user level
 */

import type { UserRank } from "./types";

export const RANKS: Record<string, UserRank> = {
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
 * Get rank based on level
 */
export const getRankFromLevel = (level: number): UserRank => {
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
