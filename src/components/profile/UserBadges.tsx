import { Award, Lock } from "lucide-react";

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

// Mock badges for now - will be replaced with real data later
const mockBadges: Badge[] = [
  {
    id: "first-live",
    name: "Premier Live",
    description: "Regarder son premier live",
    icon: "🎬",
    unlocked: true,
  },
  {
    id: "first-donation",
    name: "Généreux",
    description: "Faire son premier don",
    icon: "💝",
    unlocked: false,
  },
  {
    id: "level-5",
    name: "Habitué",
    description: "Atteindre le niveau 5",
    icon: "⭐",
    unlocked: false,
  },
  {
    id: "level-10",
    name: "Fan Dévoué",
    description: "Atteindre le niveau 10",
    icon: "🌟",
    unlocked: false,
  },
  {
    id: "100-messages",
    name: "Bavard",
    description: "Envoyer 100 messages en live",
    icon: "💬",
    unlocked: false,
  },
  {
    id: "5-favorites",
    name: "Collectionneur",
    description: "Suivre 5 créateurs",
    icon: "❤️",
    unlocked: false,
  },
];

const UserBadges = () => {
  const unlockedCount = mockBadges.filter((b) => b.unlocked).length;

  return (
    <div className="px-6">
      <div className="flex items-center gap-2 mb-4">
        <Award className="w-5 h-5 text-primary" />
        <h3 className="font-serif text-lg font-medium text-foreground">
          Badges
        </h3>
        <span className="text-sm text-muted-foreground">
          ({unlockedCount}/{mockBadges.length})
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {mockBadges.map((badge) => (
          <div
            key={badge.id}
            className={`relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
              badge.unlocked
                ? "bg-primary/10 border-primary/30"
                : "bg-muted/30 border-border/30 opacity-50"
            }`}
          >
            <span className="text-2xl mb-1">{badge.icon}</span>
            <span
              className={`text-xs font-medium text-center ${
                badge.unlocked ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              {badge.name}
            </span>
            {!badge.unlocked && (
              <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-background/50">
                <Lock className="w-4 h-4 text-muted-foreground" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserBadges;
