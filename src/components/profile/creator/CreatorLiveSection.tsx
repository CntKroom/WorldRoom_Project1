import { Play, Calendar, Clock, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { format, isToday, isTomorrow } from "date-fns";
import { fr } from "date-fns/locale";
import type { ScheduledLive } from "@/hooks/useScheduledLives";

interface CreatorLiveSectionProps {
  isLive: boolean;
  activeLiveId: string | null;
  scheduledLives: ScheduledLive[];
  isOwner: boolean;
}

const CreatorLiveSection = ({
  isLive,
  activeLiveId,
  scheduledLives,
  isOwner,
}: CreatorLiveSectionProps) => {
  const navigate = useNavigate();

  const getDateLabel = (dateStr: string): string => {
    const date = new Date(dateStr);
    if (isToday(date)) return "Aujourd'hui";
    if (isTomorrow(date)) return "Demain";
    return format(date, "EEEE d MMMM", { locale: fr });
  };

  const handleJoinLive = () => {
    navigate("/");
  };

  // If creator is live, don't show scheduled lives (they'll see it after live ends)
  // For visitors: only show the next scheduled live, not all of them
  const nextScheduledLive = scheduledLives.length > 0 ? scheduledLives[0] : null;

  // If no live content and not owner, don't show section
  if (!isLive && !nextScheduledLive && !isOwner) {
    return null;
  }

  // If creator is currently live, hide scheduled lives section for visitors
  if (isLive && !isOwner) {
    return null;
  }

  return (
    <section className="px-6 py-6">
      <div className="space-y-4">

        {/* Next Scheduled Live - only show if not currently live OR if owner */}
        {nextScheduledLive && (!isLive || isOwner) && (
          <div className="bg-card/40 backdrop-blur-sm border border-border/30 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-gold" />
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                Prochain live
              </h2>
            </div>

            <div className="p-4 rounded-xl bg-background/30 border border-border/30">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-foreground truncate mb-1">
                    {nextScheduledLive.title}
                  </h3>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {getDateLabel(nextScheduledLive.scheduledAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {format(new Date(nextScheduledLive.scheduledAt), "HH:mm")}
                    </span>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="border-gold/50 text-gold bg-gold/10 shrink-0"
                >
                  <Radio className="w-3 h-3 mr-1" />
                  Programmé
                </Badge>
              </div>

              {nextScheduledLive.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {nextScheduledLive.tags.slice(0, 3).map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="text-xs bg-muted/50"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Show count of additional scheduled lives for owner only */}
            {isOwner && scheduledLives.length > 1 && (
              <p className="text-center text-sm text-muted-foreground pt-3">
                +{scheduledLives.length - 1} autres lives programmés
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default CreatorLiveSection;
