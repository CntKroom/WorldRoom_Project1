import type { CreatorTier } from "@/lib/creatorLevels";

export interface Live {
  id: string;
  creatorId: string;
  streamerName: string;
  title: string;
  viewers: number;
  tags: string[];
  isLive: boolean;
  thumbnail: string;
  avatar: string;
  suggestion?: string;
  creatorTier?: CreatorTier;
}

export const mockLives: Live[] = [
  {
    id: "1",
    creatorId: "mock-creator-1",
    streamerName: "Léa Velours",
    title: "Murmures nocturnes",
    viewers: 1247,
    tags: ["voix", "imagination", "doux"],
    isLive: true,
    thumbnail: "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=400&h=700&fit=crop",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    suggestion: "Ferme les yeux... laisse ma voix te guider...",
    creatorTier: "gold"
  },
  {
    id: "2",
    creatorId: "mock-creator-2",
    streamerName: "Marc Ébène",
    title: "Regards qui parlent",
    viewers: 892,
    tags: ["regard", "silence", "mystère"],
    isLive: true,
    thumbnail: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=700&fit=crop",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    suggestion: "Un sourire en dit parfois plus qu'un mot...",
    creatorTier: "silver"
  },
  {
    id: "3",
    creatorId: "mock-creator-3",
    streamerName: "Sofia Carmina",
    title: "Confidences tardives",
    viewers: 2103,
    tags: ["flirt", "complicité", "charme"],
    isLive: true,
    thumbnail: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=700&fit=crop",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    suggestion: "Et toi, qu'est-ce qui te fait vibrer ?",
    creatorTier: "diamond"
  },
  {
    id: "4",
    creatorId: "mock-creator-4",
    streamerName: "Alex Nuit",
    title: "Pensées intimes",
    viewers: 654,
    tags: ["teasing", "jeu", "séduction"],
    isLive: true,
    thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=700&fit=crop",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
    suggestion: "Devine ce que je pense de toi...",
    creatorTier: "bronze"
  },
  {
    id: "5",
    creatorId: "mock-creator-5",
    streamerName: "Luna Prune",
    title: "Douceurs du soir",
    viewers: 1567,
    tags: ["doux", "voix", "apaisement"],
    isLive: true,
    thumbnail: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=700&fit=crop",
    avatar: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=100&h=100&fit=crop",
    suggestion: "Prends le temps... savoure cet instant...",
    creatorTier: "gold"
  },
];

// Activités
export const activityTags = [
  { id: "discussion", label: "Discussion", icon: "💬" },
  { id: "cuisine", label: "Cuisine", icon: "🍳" },
  { id: "menage", label: "Ménage", icon: "🧹" },
  { id: "promenade", label: "Promenade", icon: "🚶" },
  { id: "bricolage", label: "Bricolage", icon: "🔧" },
  { id: "rangement", label: "Rangement", icon: "📦" },
  { id: "jeux", label: "Jeux", icon: "🎮" },
  { id: "sport", label: "Sport", icon: "💪" },
  { id: "diy", label: "DIY", icon: "✂️" },
  { id: "quotidien", label: "Quotidien", icon: "☀️" },
  { id: "murmure", label: "Murmure", icon: "🤫" },
  { id: "flirt", label: "Flirt", icon: "💋" },
  { id: "etudes", label: "Etudes", icon: "📚" },
  { id: "travail", label: "Travail", icon: "💼" },
  { id: "danse", label: "Danse", icon: "💃" },
  { id: "musique", label: "Musique", icon: "🎵" },
  { id: "soins", label: "Soins", icon: "💅" },
  { id: "seprepare", label: "SePrépare", icon: "💄" },
  { id: "routine", label: "Routine", icon: "🔄" },
  { id: "reveil", label: "Réveil", icon: "⏰" },
  { id: "detente", label: "Détente", icon: "🧘" },
  { id: "coucher", label: "Coucher", icon: "🌙" },
];

// Style
export const styleTags = [
  { id: "chic", label: "Chic", icon: "👗" },
  { id: "casual", label: "Casual", icon: "👕" },
  { id: "streetwear", label: "Streetwear", icon: "🧢" },
  { id: "fashion", label: "Fashion", icon: "✨" },
  { id: "retro", label: "Rétro", icon: "🕰️" },
  { id: "cosplay", label: "Cosplay", icon: "🎭" },
  { id: "talons", label: "Talons", icon: "👠" },
  { id: "sneakers", label: "Sneakers", icon: "👟" },
  { id: "pieds", label: "Pieds", icon: "🦶" },
  { id: "collant", label: "Collant", icon: "🩱" },
  { id: "decollete", label: "Décolleté", icon: "👙" },
  { id: "moulant", label: "Moulant", icon: "🎀" },
  { id: "oversized", label: "Oversized", icon: "🧥" },
  { id: "transparent", label: "Transparent", icon: "🫧" },
  { id: "accessoires", label: "Accessoires", icon: "💍" },
];

// Mood
export const moodTags = [
  { id: "timide", label: "Timide", icon: "🙈" },
  { id: "malice", label: "Malice", icon: "😈" },
];

// Combined for backward compatibility
export const ambianceTags = [...activityTags, ...styleTags, ...moodTags];
