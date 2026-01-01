/**
 * Creator Level Tiers Configuration
 * Thresholds can be adjusted without refactoring
 */

import type { CreatorLevel, CreatorTier } from "./types";

// Configurable thresholds (total Koi Coins received)
export const CREATOR_TIER_THRESHOLDS = {
  bronze: 0,
  silver: 10_000,
  gold: 50_000,
  diamond: 150_000,
} as const;

export const CREATOR_TIERS: Record<CreatorTier, CreatorLevel> = {
  bronze: {
    tier: "bronze",
    name: "Bronze",
    nameFr: "Bronze",
    threshold: CREATOR_TIER_THRESHOLDS.bronze,
    color: "text-amber-600",
    bgColor: "bg-amber-600/20",
    borderColor: "border-amber-600/40",
    glowColor: "shadow-amber-600/30",
    textGlow: "drop-shadow-[0_0_4px_rgba(217,119,6,0.5)]",
    icon: "Shield",
  },
  silver: {
    tier: "silver",
    name: "Silver",
    nameFr: "Argent",
    threshold: CREATOR_TIER_THRESHOLDS.silver,
    color: "text-slate-300",
    bgColor: "bg-slate-300/20",
    borderColor: "border-slate-300/40",
    glowColor: "shadow-slate-300/30",
    textGlow: "drop-shadow-[0_0_6px_rgba(203,213,225,0.6)]",
    icon: "ShieldCheck",
  },
  gold: {
    tier: "gold",
    name: "Gold",
    nameFr: "Or",
    threshold: CREATOR_TIER_THRESHOLDS.gold,
    color: "text-gold",
    bgColor: "bg-gold/20",
    borderColor: "border-gold/40",
    glowColor: "shadow-gold/30",
    textGlow: "drop-shadow-[0_0_8px_rgba(212,175,55,0.7)]",
    icon: "Crown",
  },
  diamond: {
    tier: "diamond",
    name: "Diamond",
    nameFr: "Diamant",
    threshold: CREATOR_TIER_THRESHOLDS.diamond,
    color: "text-cyan-300",
    bgColor: "bg-cyan-300/20",
    borderColor: "border-cyan-300/40",
    glowColor: "shadow-cyan-300/40",
    textGlow: "drop-shadow-[0_0_12px_rgba(103,232,249,0.8)]",
    icon: "Gem",
  },
};

// Ordered list for progression calculations
export const TIER_ORDER: CreatorTier[] = ["bronze", "silver", "gold", "diamond"];
