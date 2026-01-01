/**
 * Creator Level Badge Component
 * Displays the creator's tier badge with appropriate styling
 */

import { Shield, ShieldCheck, Crown, Gem } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { CreatorLevel, CreatorTier } from "@/lib/creatorLevels";

interface CreatorLevelBadgeProps {
  tier: CreatorTier;
  level: CreatorLevel;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

const TIER_ICONS = {
  bronze: Shield,
  silver: ShieldCheck,
  gold: Crown,
  diamond: Gem,
};

const SIZE_CLASSES = {
  sm: {
    badge: "px-1.5 py-0.5 text-xs",
    icon: "w-3 h-3",
  },
  md: {
    badge: "px-2 py-1 text-xs",
    icon: "w-3.5 h-3.5",
  },
  lg: {
    badge: "px-3 py-1.5 text-sm",
    icon: "w-4 h-4",
  },
};

export function CreatorLevelBadge({
  tier,
  level,
  size = "md",
  showLabel = true,
  className,
}: CreatorLevelBadgeProps) {
  const Icon = TIER_ICONS[tier];
  const sizeClasses = SIZE_CLASSES[size];

  return (
    <Badge
      className={cn(
        level.bgColor,
        level.color,
        level.borderColor,
        level.textGlow,
        sizeClasses.badge,
        "font-medium border transition-all",
        className
      )}
    >
      <Icon className={cn(sizeClasses.icon, showLabel && "mr-1")} />
      {showLabel && level.nameFr}
    </Badge>
  );
}

export default CreatorLevelBadge;
