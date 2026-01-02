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

// Activités
export const ACTIVITY_TAGS = [
  "Discussion",
  "Cuisine",
  "Ménage",
  "Promenade",
  "Bricolage",
  "Rangement",
  "Jeux",
  "Sport",
  "DIY",
  "Quotidien",
  "Murmure",
  "Flirt",
  "Etudes",
  "Travail",
  "Danse",
  "Musique",
  "Soins",
  "SePrépare",
  "Routine",
  "Réveil",
  "Détente",
  "Coucher",
] as const;

// Style
export const STYLE_TAGS = [
  "Chic",
  "Casual",
  "Streetwear",
  "Fashion",
  "Rétro",
  "Cosplay",
  "Talons",
  "Sneakers",
  "Pieds",
  "Collant",
  "Décolleté",
  "Moulant",
  "Oversized",
  "Transparent",
  "Accessoires",
] as const;

// Mood
export const MOOD_TAGS = [
  "Timide",
  "Malice",
] as const;

// Combined ambiance tags for backward compatibility
export const AMBIANCE_TAGS = [
  ...ACTIVITY_TAGS,
  ...STYLE_TAGS,
  ...MOOD_TAGS,
] as const;

// ============ User Progression ============
export const XP_PER_COIN_SPENT = 5;
export const MAX_USER_LEVEL = 100;
