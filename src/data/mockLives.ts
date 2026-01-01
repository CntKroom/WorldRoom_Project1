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

export const ambianceTags = [
  { id: "flirt", label: "Flirt", icon: "💋" },
  { id: "teasing", label: "Teasing", icon: "😏" },
  { id: "voix", label: "Voix", icon: "🎙️" },
  { id: "regard", label: "Regard", icon: "👁️" },
  { id: "imagination", label: "Imagination", icon: "✨" },
  { id: "doux", label: "Doux", icon: "🌙" },
  { id: "mystère", label: "Mystère", icon: "🔮" },
  { id: "complicité", label: "Complicité", icon: "💫" },
];
