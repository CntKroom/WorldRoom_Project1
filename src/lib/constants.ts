/**
 * Application-wide constants
 * Centralizes shared values across components
 */

// ============ Donation Presets ============
export const DONATION_PRESET_AMOUNTS = [5, 10, 20, 50, 100, 500] as const;
export const MAX_DONATION_AMOUNT = 99999;

// ============ Creator Tags ============
export const AVAILABLE_CREATOR_TAGS = [
  "Charme",
  "Conversation",
  "Détente",
  "ASMR",
  "Musique",
  "Gaming",
  "Lifestyle",
  "Fitness",
  "Cuisine",
  "Art",
] as const;

export const AMBIANCE_TAGS = [
  "Sensuel",
  "Doux",
  "Mystérieux",
  "Intense",
  "Playful",
  "Romantique",
  "Coquin",
  "Élégant",
] as const;

// ============ User Progression ============
export const XP_PER_COIN_SPENT = 5;
export const MAX_USER_LEVEL = 100;
